# Trang web Netheron

Trang tĩnh, không cần cài gì: `index.html`, `style.css`, `site.js`, hình trong `img/`, phim trong `video/`, chữ trong `fonts/` (Fredoka và Nunito, giấy phép mở OFL).

**Xem trên máy:** trong thư mục này chạy lệnh dưới rồi mở http://localhost:8077

```bash
python3 tools/serve.py
```

**Khi game đã phát hành:** ở đầu `site.js`, đổi `false` thành `true` cho game đó. Dòng "Coming soon" tự đổi thành nút Google Play.

**Khi có kênh YouTube, X, Instagram, Reddit:** điền link vào `SOCIAL` ở đầu `site.js`. Ô nào trống thì không hiện.

**Địa chỉ:** https://netherongames.github.io, tự cập nhật vài phút sau mỗi lần đẩy lên nhánh `main`. Đổi địa chỉ (tên miền riêng) thì sửa ba dòng `https://netherongames.github.io` ở đầu `index.html`.

**`app-ads.txt`** dùng cho AdMob: phải khớp với dòng AdMob đưa cho bạn (AdMob > Ứng dụng > app-ads.txt).

**Đổi hình:** hình gốc của ChatGPT ở `art_src/`, sửa xong chạy `python3 tools/cut_art.py`.

**Tốc độ mở trang:** lúc đầu chỉ tải phần mở màn. Ảnh chờ của phim (`data-poster` trong `index.html`) và tranh Namewake chỉ tải khi sắp kéo tới. Chữ trong `fonts/` là bản rút gọn, chỉ có chữ Latin; đổi chữ thì để bản đầy đủ vào `art_src/fonts/` rồi chạy `python3 tools/make_fonts.py`.

## Trang chính sách

Thư mục `app-policy/` giữ các trang Privacy, Terms và Delete data của **ba game** (`mossy_falls`, `namewake`, `miner_keep`; chuyển từ kho `app-policy` cũ, 2026-12-28). Địa chỉ: `https://netherongames.github.io/app-policy/<tên game>/privacy.html`. Sửa nội dung ở đây. Trang của các app khác vẫn ở kho cũ; ở đó, trang của ba game chỉ tự chuyển người xem sang đây, nên đừng xoá kho cũ.
