# `vbook/zips/` — package đã phát hành

Mỗi extension một file `<ext-id>.zip` bên trong có `plugin.json` + `icon.png` + `src/*.js`.
Tạo bằng:

```bash
node vbook/studio/studio.js pack <ext-id>
```

`pack` tự tăng `version` trong `plugin.json` cục bộ và trong entry đã có ở catalog gốc `plugin.json`, rồi ghi zip vào đây.
**Không sửa zip thủ công.**

Entry tương ứng trong catalog gốc trỏ raw URL:

```text
https://raw.githubusercontent.com/hongtrantiende/Extransion-TTC/main/vbook/zips/<ext-id>.zip
```

Ngày 05-12-2026: 0 zip (194 zip cũ, 9 623 998 B, đã xoá ở commit `622936d`). Khôi phục nếu cần:
`git checkout backup/pre-cleanup-20261205 -- extensions/zips`.
