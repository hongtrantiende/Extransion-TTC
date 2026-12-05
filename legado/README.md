# Lane Legado — book source / RSS source cho app mã nguồn mở Legado (và fork Novela-MD3)

Thư mục này chứa **toàn bộ** những gì liên quan tới nguồn dạng Legado JSON. Nguồn vBook extension nằm ở `../vbook/`.

## Cấu trúc

| Đường dẫn | Số đo (05-12) | Vai trò |
|---|---|---|
| `skill/` | 28 file / 211 383 B | **một** thư mục skill duy nhất, gộp từ 3 skill cũ: hub `SKILL.md` 8 865 B, `experience.md` 80 810 B, `references/01`–`12`, `templates/` (6), `creation/` (3), `devtools/` (3 script + SKILL.md) |
| `books/` | 0 file (+ `README.md`) | mỗi book source một file `<slug>.json`; bản backup `.orig.json` / `.V*-device-backup.json` bị `.gitignore` |
| `rss/` | 0 file (+ `README.md`) | mỗi RSS source một file `<slug>.json` + aggregate `rss/sources.json` |

Aggregate của book source vẫn sinh ra ở **root repo**: `../sources.json`, bằng `python3 ../scripts/catalog.py build`.
Tài liệu chữ viết cho lane này ở `../docs/legado/` (`books.md`, `rss.md`).

## Vào nghề

1. Đọc `skill/SKILL.md` — hub, có bảng "tình huống → file cần đọc" và ba luật sắt.
2. Cần viết rule sâu: `skill/creation/SKILL.md`, tra `skill/creation/reference.md`, mẫu ở `skill/creation/examples.md`.
3. Cần cài/test trên máy thật: `skill/devtools/SKILL.md` + `skill/devtools/scripts/`
   (dịch vụ web `1122`, WebSocket debug `1123`, `bridge_debug.py`, `source_roundtrip.mjs`, `ws_debug.ps1`).
4. Bài học mới ghi vào `skill/experience.md` theo khuôn §0 — mục kế tiếp là **§24**.

## Kiểm tra

```bash
python3 scripts/catalog.py validate     # từ root repo
```

Lane đang **trống theo thiết kế** (toàn bộ nguồn Legado đã xoá ngày 05-12, xem commit `622936d`). Vì vậy `validate`
báo đúng 2 ERROR: `no book source JSON files found` và `no RSS source JSON files found`. Đó là trạng thái đúng,
không phải lỗi; thêm nguồn vào `legado/books/` rồi chạy `build` là số ERROR giảm.

## Ghi chú về đường dẫn trong tài liệu của skill

Skill được chép từ repo `hongtrantiende/novela-md3`, nên trong `skill/` vẫn còn các chuỗi
`.qoder/skills/...`, `docs/dev/operating-knowledge.md`, `docs/dev/source-knowledge.md`, `.qoder/sources/...` —
những đường dẫn đó **thuộc repo kia**, không tồn tại ở repo này. Xem thêm `skill/README.md`.
