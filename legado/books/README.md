# `legado/books/` — book source Legado

Mỗi nguồn sách một file JSON tên `<slug>.json` (`slug` latin hoá không dấu, không thêm chữ
"Truyen/Doc/Sach"). Trường bắt buộc theo `scripts/catalog.py`: `bookSourceName`, `bookSourceUrl`,
và ít nhất một trong `ruleSearch` / `ruleToc` / `ruleContent` phải có nội dung.

Aggregate sinh tự động, **không sửa tay**:

```bash
python3 scripts/catalog.py build      # ghi root/sources.json
python3 scripts/catalog.py validate
```

Muốn giữ một nguồn ngoài aggregate (nguồn chờ, nguồn dễ chết) thì đặt vào `books/skipped/`.
Hai loại file backup bị `.gitignore`: `*.orig.json` và `*.V*-device-backup.json`.

Cách viết rule: đọc `../skill/creation/SKILL.md`. Kinh nghiệm thực chiến: `../skill/experience.md`.

Ngày 05-12-2026: 0 nguồn (11 file cũ, 287 191 B, đã xoá ở commit `622936d`). Khôi phục nếu cần:
`git checkout backup/pre-cleanup-20261205 -- legado/books`.
