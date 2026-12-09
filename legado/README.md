# Lane Legado — book source / RSS source cho app mã nguồn mở Legado (và fork Novela-MD3)

Thư mục này chứa **toàn bộ** những gì liên quan tới nguồn dạng Legado JSON: kỹ năng làm nguồn, book source, RSS
source. Đây cũng là hai lane dữ liệu duy nhất của repo.

## Cấu trúc

| Đường dẫn | Vai trò |
|---|---|
| `skill/` | **một** thư mục skill duy nhất, gộp từ 3 skill cũ: hub `SKILL.md`, `experience.md` (§1–§25), `references/01`–`11`, `templates/` (6), `creation/` (3), `devtools/` (4) |
| `books/` | mỗi book source một file `<slug>.json` — hiện có **19** nguồn, **284 812 B** JSON |
| `rss/` | mỗi RSS source một file `<slug>.json` (**2**) + aggregate `rss/sources.json` (**19 177 B**) |
| `fixtures/` | **4** file / **7 830 B** — kết quả đo thật trên điện thoại qua cầu nối 09-12 (`wikicv`, `lcread`, `hentaiz`, `damconuong`), khuôn ở `skill/references/06-device-bridge.md` §F |

Số đo cả lane (tính cả `README.md`, `git ls-files` + `wc -c`, đo lại 09-12-2026): **56 file / 575 646 B** — `skill/`
**27 file / 235 541 B**, `books/` **20 file / 289 105 B**, `rss/` **4 file / 40 282 B**, `fixtures/` **4 file /
7 830 B**, `README.md` ở đây.
Aggregate của book source sinh ra ở **root repo**: `../sources.json` (**292 433 B**, **19** phần tử) bằng
`python3 ../scripts/catalog.py build`. Tài liệu chữ viết cho lane này: `../docs/legado/books.md`, `../docs/legado/rss.md`.

## Vào nghề

1. Đọc `skill/SKILL.md` — hub, có bảng "tình huống → file cần đọc" và ba luật sắt.
2. Cần viết rule sâu: `skill/creation/SKILL.md`, tra `skill/creation/reference.md`, mẫu ở `skill/creation/examples.md`.
3. Cần cài/test trên máy thật: `skill/devtools/SKILL.md` + `skill/devtools/scripts/`
   (dịch vụ web `1122`, WebSocket debug `1123`, `bridge_debug.py`, `source_roundtrip.mjs`, `ws_debug.ps1`).
4. Tra kho nguồn hiện có: `skill/references/09-source-inventory.md` (19 nguồn, **896** tab khám phá).
5. Bài học mới ghi vào `skill/experience.md` theo khuôn §0 — mục kế tiếp là **§26**.

## Kiểm tra

```bash
python3 scripts/catalog.py build      # từ root repo
python3 scripts/catalog.py validate
```

Kết quả hiện tại (05-12-2026, sau khi dựng lại nguồn và gỡ lane extension):

```text
books: 19 active, 0 skipped
rss: 2 active (manga18fx-rss, sang-tac-viet-rss)
OK: 0 errors, 0 warning(s)
```

`catalog.py` giờ chỉ kiểm hai lane trên: không còn đọc catalog extension, zip hay icon nào.

## Nguồn gốc dữ liệu và đường dẫn chéo

19 book source + 2 RSS được chép nguyên trạng từ repo `hongtrantiende/novela-md3` (`.qoder/sources/`, commit
`eac542e88`), nơi đã đo đủ 5 target trên điện thoại thật. Vì vậy trong `skill/` vẫn còn các chuỗi
`.qoder/skills/...`, `.qoder/sources/...`, `docs/dev/operating-knowledge.md`, `docs/dev/source-knowledge.md` —
**những đường dẫn đó thuộc repo kia**, không tồn tại ở repo này. Xem thêm `skill/README.md`.

Ngày **09-12-2026** `skill/` được đồng bộ lại một chiều từ head `219b8a74e` của repo gốc (9 tệp `references/`,
`templates/harness_rule.py`, hai mục §24–§25 của `experience.md`, §6 của hub) và `fixtures/` được thêm cùng lượt —
`fixtures/` cũng chép từ `.qoder/sources/fixtures/` của repo kia. Bốn chỗ giữ nguyên vì là chữ riêng của repo này:
`references/09`, `references/10`, `creation/`, `devtools/`. Bảng đối chiếu đường dẫn: `skill/README.md`.
