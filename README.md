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
