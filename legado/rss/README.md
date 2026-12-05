# `legado/rss/` — RSS source Legado

Mỗi nguồn một file `<slug>.json`. Yêu cầu mà `scripts/catalog.py validate` kiểm tra:

| Trường | Ràng buộc |
|---|---|
| `sourceName` | không rỗng |
| `sourceUrl` | không rỗng |
| `ruleDescription` | **phải để trống** |
| `ruleContent` | phải bắt đầu bằng `@js:` |
| `ruleArticles` | phải có |

Aggregate `rss/sources.json` là mảng, số phần tử **phải đúng** bằng số file nguồn trong thư mục này
(không tính `sources.json`).

Ngày 05-12-2026: 0 nguồn (4 file cũ, 12 024 B, đã xoá ở commit `622936d`). Khôi phục nếu cần:
`git checkout backup/pre-cleanup-20261205 -- legado/rss`.
