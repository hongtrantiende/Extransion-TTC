# `vbook/sources/` — extension đang soạn

Mỗi extension một thư mục con, tên **chữ thường, không dấu, không khoảng trắng** (kiểu `truyenfull`, `douyinxs`):

```text
vbook/sources/<ext-id>/
├── plugin.json      # metadata (9 khoá) + script (7 hàm)
├── icon.png
└── src/*.js         # ES5 thuần
```

Đây là chỗ làm việc, **không phải** chỗ phát hành. Phát hành là `vbook/zips/<ext-id>.zip` do
`node vbook/studio/studio.js pack <ext-id>` tạo ra.

Ngày 05-12-2026 lane này trống (91 file nguồn cũ đã xoá ở commit `622936d`; khôi phục nếu cần:
`git checkout backup/pre-cleanup-20261205 -- extensions/sources`).
