# t-btime.github.io

Trang thanh toán & tải tBosch — GitHub Pages của repo `t-btime/t-btime.github.io`.

## Cấu trúc

```
├── index.html        # User: đăng ký / nhập mã / QR thanh toán / tải license + exe
├── admin.html        # Admin: login + duyệt mã (gọi CI build license)
├── css/style.css
├── js/
│   ├── firebase-config.js  # Firebase config + BANK + PRICE
│   ├── qr.js               # VietQR EMVCo payload encoder
│   ├── app.js              # user flow
│   └── admin.js            # admin flow
├── release/tBosch.exe      # bản exe mới nhất cho user tải
└── res/                    # logo
```

## Deploy

GitHub Pages render tự động từ nhánh `main` (root). Chỉ cần push:

```bash
git add -A && git commit -m "update" && git push origin main
```

## Cập nhật exe

Copy bản build mới:

```bash
cp /path/to/tBosch.exe release/tBosch.exe
git add release/tBosch.exe && git commit -m "release: new exe" && git push
```

Xem hướng dẫn setup Firebase/CI trong repo chính
(`python_bosch_working_time_tool` → `payment_web/README.md`).
