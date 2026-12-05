# Tài liệu dự án

Đây là nguồn kiến thức chuẩn của Extransion-TTC. `memory/` chỉ còn là log lịch sử; khi tài liệu và memory lệch nhau, tài liệu trong `docs/` thắng.

> Từ **05-12-2026** repo **không còn nguồn nào** (xem `README.md`). Docs bên dưới mô tả khuôn và kinh nghiệm, không còn
> mô tả trạng thái đang chạy; các đường dẫn `plugin.json`, `extensions/zips`, `legado/books` là layout cũ.

## Đọc theo việc đang làm

| Việc | Đọc |
|---|---|
| Hiểu repo, entry point, data flow | `project/architecture.md` |
| Tiếp tục công việc sau nhiều phiên | `project/decisions.md`, `project/lessons.md` |
| Tạo/sửa nguồn Legado: quy trình, 12 tài liệu tham chiếu, 6 khuôn mẫu, nhật ký §1–§21 | `.agents/skills/legado-source-kit/SKILL.md` |
| Cách đăng extension lên chợ vBook `vbookext.me` | `.agents/skills/legado-source-kit/references/12-vbook-publish.md` |
| Viết/sửa extension VBook | `vbook/extensions.md` |
| Test extension trên máy thật | `vbook/testing.md` |
| Sửa book source Legado | `legado/books.md` |
| Sửa RSS source Legado | `legado/rss.md` |
| Tra cứu sâu về engine / trang khó | `vbook/reference/` |

## Nguyên tắc tài liệu

- Một chủ đề một file; không copy nguyên playbook dài vào nhiều nơi.
- Đường dẫn trong docs phải là đường dẫn hiện tại của repo.
- Kinh nghiệm mới ghi vào `project/lessons.md`; quyết định kiến trúc ghi vào `project/decisions.md`.
- Log phiên làm việc vẫn nằm trong `memory/episodic/`, nhưng không dùng làm nguồn chuẩn.
- Không ghi token, khóa API, `.env` hoặc IP riêng của máy vào docs.

## Cây tài liệu

```text
docs/
├── project/
│   ├── architecture.md
│   ├── decisions.md
│   └── lessons.md
├── vbook/
│   ├── extensions.md
│   ├── testing.md
│   └── reference/
│       ├── README.md
│       ├── runtime.md
│       ├── hard-sites.md
│       ├── upstream-lessons.md
│       └── repair.md
└── legado/
    ├── books.md
    └── rss.md
```
