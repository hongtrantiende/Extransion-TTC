# Tài liệu dự án

Đây là nguồn kiến thức chuẩn của Extransion-TTC. `memory/` chỉ còn là log lịch sử; khi tài liệu và memory lệch nhau, tài liệu trong `docs/` thắng.

> Từ **05-12-2026** repo đi qua ba đợt: dọn sạch nguồn cũ (`622936d`, xoá 502 file / 17 427 611 B), tái cấu trúc thành
> **hai lane** `legado/` và `vbook/` (`61eb567` + `33f1f97`), rồi **dựng lại toàn bộ nguồn Legado** (lượt này:
> **19** book source + **2** RSS source, `validate` ra `OK: 0 errors`). Lane `vbook/` vẫn **trống** có chủ đích — chỉ
> còn kit vendor và studio. Đường dẫn `extensions/*` xuất hiện trong `memory/episodic/` là layout cũ;
> `docs/project/architecture.md` mới là nguồn chuẩn.

## Đọc theo việc đang làm

| Việc | Đọc |
|---|---|
| Hiểu repo, entry point, data flow | `project/architecture.md` |
| Tiếp tục công việc sau nhiều phiên | `project/decisions.md`, `project/lessons.md` |
| Tạo/sửa nguồn Legado: quy trình, 12 tài liệu tham chiếu, 6 khuôn mẫu, nhật ký §1–§23 | `legado/skill/SKILL.md` |
| Cách đăng extension lên chợ vBook `vbookext.me` | `legado/skill/references/12-vbook-publish.md` |
| Làm extension vBook theo khuôn chuẩn (skill + CLI + templates) | `vbook/skill/.agents/skills/vbook-extensions/SKILL.md` |
| Viết/sửa extension VBook | `vbook/extensions.md` |
| Test extension trên máy thật | `vbook/testing.md` |
| Sửa book source Legado | `legado/books.md` |
| Sửa RSS source Legado | `legado/rss.md` |
| Kiểm kê 19 nguồn đang có (domain, số tab, cái bẫy) | `../legado/skill/references/09-source-inventory.md` |
| Hợp đồng file nguồn mà validator kiểm tra | `../legado/books/README.md`, `../legado/rss/README.md` |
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
