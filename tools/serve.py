"""Shows the website on this computer:  python3 tools/serve.py  -> http://localhost:8077"""
import functools
import http.server
from pathlib import Path


class Page(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128  # the page asks for many files at once; the usual 5 drops some of them


print("http://localhost:8077")
Server(("127.0.0.1", 8077), functools.partial(Page, directory=Path(__file__).resolve().parents[1])).serve_forever()
