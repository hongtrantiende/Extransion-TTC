# Lane Legado — book source / RSS source cho app mã nguồn mở Legado (và fork Novela-MD3)

Thư mục này chứa **toàn bộ** những gì liên quan tới nguồn dạng Legado JSON: kỹ năng làm nguồn, book source, RSS
source. Đây cũng là hai lane dữ liệu duy nhất của repo.

## Cấu trúc

| Đường dẫn | Vai trò |
|---|---|
| `skill/` | **một** thư mục skill duy nhất, gộp từ 3 skill cũ: hub `SKILL.md`, `experience.md` (§1–§26), `references/01`–`11`, `templates/` (6), `creation/` (3), `devtools/` (4) |
| `books/` | mỗi book source một file `<slug>.json` — hiện có **22** nguồn, **375 536 B** JSON |
| `rss/` | mỗi RSS source một file `<slug>.json` (**2**) + aggregate `rss/sources.json` (**19 177 B**) |

Số đo cả lane (tính cả `README.md`, `git ls-files` + `wc -c`, 06-12-2026): **55 file / 651 413 B** — `skill/` **27 file /
237 181 B**, `books/` **23 file / 381 234 B**, `rss/` **4 file / 40 282 B**, `README.md` ở đây.
Aggregate của book source sinh ra ở **root repo**: `../sources.json` (**384 033 B**, **22** phần tử) bằng
`python3 ../scripts/catalog.py build`. Tài liệu chữ viết cho lane này: `../docs/legado/books.md`, `../docs/legado/rss.md`.

## Vào nghề

1. Đọc `skill/SKILL.md` — hub, có bảng "tình huống → file cần đọc" và ba luật sắt.
2. Cần viết rule sâu: `skill/creation/SKILL.md`, tra `skill/creation/reference.md`, mẫu ở `skill/creation/examples.md`.
3. Cần cài/test trên máy thật: `skill/devtools/SKILL.md` + `skill/devtools/scripts/`
   (dịch vụ web `1122`, WebSocket debug `1123`, `bridge_debug.py`, `source_roundtrip.mjs`, `ws_debug.ps1`).
4. Tra kho nguồn hiện có: `skill/references/09-source-inventory.md` (22 nguồn, **1018** tab khám phá, **764** chỗ `{{page}}`).
5. Bài học mới ghi vào `skill/experience.md` theo khuôn §0 — mục kế tiếp là **§27**.

## Kiểm tra

```bash
python3 scripts/catalog.py build      # từ root repo
python3 scripts/catalog.py validate
```

Kết quả hiện tại (06-12-2026, sau khi thêm nguồn audio và nguồn video tự dựng):

```text
books: 21 active, 0 skipped
rss: 2 active (manga18fx-rss, sang-tac-viet-rss)
OK: 0 errors, 0 warning(s)
```

`catalog.py` giờ chỉ kiểm hai lane trên: không còn đọc catalog extension, zip hay icon nào.

## Nguồn gốc dữ liệu và đường dẫn chéo

19 book source + 2 RSS được chép nguyên trạng từ repo `hongtrantiende/novela-md3` (`.qoder/sources/`, commit
`eac542e88`), nơi đã đo đủ 5 target trên điện thoại thật. Vì vậy trong `skill/` vẫn còn các chuỗi
`.qoder/skills/...`, `.qoder/sources/...`, `docs/dev/operating-knowledge.md`, `docs/dev/source-knowledge.md` —
**những đường dẫn đó thuộc repo kia**, không tồn tại ở repo này. Xem thêm `skill/README.md`.
