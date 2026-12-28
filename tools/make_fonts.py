"""Makes the small web fonts (fonts/*.woff2) from the full ones (art_src/fonts/*.ttf). Needs node for the packing.
Run after a font changes, or when a text uses a letter outside KEEP:  python3 tools/make_fonts.py"""
import struct
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
KEEP = [*range(0x20, 0x7F), *range(0xA0, 0x100), 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x2122]
TAGS = "cmap head hhea hmtx maxp name OS/2 post cvt fpgm glyf loca prep CFF VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB".split()
PACK = "const z=require('zlib'),b=[];process.stdin.on('data',d=>b.push(d)).on('end',()=>{const d=Buffer.concat(b),c=z.constants;process.stdout.write(z.brotliCompressSync(d,{params:{[c.BROTLI_PARAM_QUALITY]:11,[c.BROTLI_PARAM_MODE]:c.BROTLI_MODE_FONT,[c.BROTLI_PARAM_SIZE_HINT]:d.length}}))})"


def u16(d, at):
    return struct.unpack_from(">H", d, at)[0]


def u32(d, at):
    return struct.unpack_from(">I", d, at)[0]


def glyphs_of(cmap):
    """letter -> glyph, from the format 4 table"""
    for i in range(u16(cmap, 2)):
        at = u32(cmap, 8 + i * 8)
        if u16(cmap, at) == 4:
            break
    else:
        raise SystemExit("no format 4 cmap")
    n = u16(cmap, at + 6) // 2
    ends, starts, deltas, ranges = at + 14, at + 16 + 2 * n, at + 16 + 4 * n, at + 16 + 6 * n
    found = {}
    for k in range(n):
        a, z, delta, r = (u16(cmap, t + 2 * k) for t in (starts, ends, deltas, ranges))
        for c in range(a, z + 1):
            g = u16(cmap, ranges + 2 * k + r + 2 * (c - a)) if r else c
            found[c] = (g + delta) & 0xFFFF if g or not r else 0
    return found


def parts_of(g):
    """the glyphs a composite glyph is built from"""
    if len(g) < 10 or struct.unpack_from(">h", g)[0] >= 0:
        return
    at, more = 10, True
    while more:
        flags = u16(g, at)
        yield u16(g, at + 2)
        at += 4 + (4 if flags & 1 else 2) + (2 if flags & 8 else 4 if flags & 0x40 else 8 if flags & 0x80 else 0)
        more = flags & 0x20


def base128(n):
    out = [n & 127]
    while n := n >> 7:
        out.insert(0, n & 127 | 128)
    return bytes(out)


def make(src, dst):
    d = src.read_bytes()
    t = {d[p:p + 4].decode().strip(): d[u32(d, p + 8):u32(d, p + 8) + u32(d, p + 12)] for p in range(12, 12 + 16 * u16(d, 4), 16)}
    count, long = u16(t["maxp"], 4), u16(t["head"], 50)
    loca = [u32(t["loca"], 4 * i) if long else 2 * u16(t["loca"], 2 * i) for i in range(count + 1)]
    glyf = [t["glyf"][loca[i]:loca[i + 1]] for i in range(count)]
    letters = glyphs_of(t["cmap"])
    keep, todo = set(), [0, *(letters[c] for c in KEEP if c in letters)]
    while todo:
        if (g := todo.pop()) not in keep:
            keep.add(g)
            todo += parts_of(glyf[g])
    body, marks = b"", [0]
    for i, g in enumerate(glyf):
        if i in keep:
            body += g + b"\0" * (-len(g) % 4)
        marks.append(len(body))
    t["glyf"], t["loca"] = body, struct.pack(f">{count + 1}I", *marks)
    head = bytearray(t["head"])
    struct.pack_into(">H", head, 16, u16(head, 16) | 0x800)
    struct.pack_into(">H", head, 50, 1)
    t["head"] = bytes(head)
    t["post"] = struct.pack(">I", 0x30000) + t["post"][4:32]
    # the letters left out must fall back to another font, not show as gaps
    segs = []
    for c in sorted(c for c in KEEP if letters.get(c)):
        if segs and segs[-1][1] == c - 1 and letters[c] - c == segs[-1][2]:
            segs[-1][1] = c
        else:
            segs.append([c, c, letters[c] - c])
    segs.append([0xFFFF, 0xFFFF, 1])
    n = len(segs)
    two = 2 ** (n.bit_length() - 1)
    table = struct.pack(">7H", 4, 16 + 8 * n, 0, 2 * n, 2 * two, two.bit_length() - 1, 2 * (n - two))
    table += b"".join(struct.pack(">H", s[1]) for s in segs) + b"\0\0" + b"".join(struct.pack(">H", s[0]) for s in segs)
    table += b"".join(struct.pack(">H", s[2] & 0xFFFF) for s in segs) + b"\0\0" * n
    t["cmap"] = struct.pack(">HHHHI", 0, 1, 3, 1, 12) + table
    for gone in ("GSUB", "STAT", "DSIG"):
        t.pop(gone, None)
    names = sorted(t, key=lambda k: (TAGS.index(k)))
    listing = b"".join(bytes([TAGS.index(k) | (0xC0 if k in ("glyf", "loca") else 0)]) + base128(len(t[k])) for k in names)
    packed = subprocess.run(["node", "-e", PACK], input=b"".join(t[k] for k in names), capture_output=True, check=True).stdout
    size = 48 + len(listing) + len(packed)
    pad = -size % 4
    whole = 12 + 16 * len(t) + sum(len(v) + -len(v) % 4 for v in t.values())
    dst.write_bytes(struct.pack(">4s4sIHHIIHHIIIII", b"wOF2", d[:4], size + pad, len(t), 0, whole, len(packed), 1, 0, 0, 0, 0, 0, 0) + listing + packed + b"\0" * pad)
    print(dst.name, len(d) // 1000, "->", round(dst.stat().st_size / 1000, 1), "KB,", len(keep), "of", count, "glyphs")


for font in sorted((ROOT / "art_src/fonts").glob("*.ttf")):
    make(font, ROOT / "fonts" / f"{font.stem}.woff2")
