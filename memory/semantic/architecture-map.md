# Repository Architecture Map

Bản đồ nhanh. Nguồn chuẩn đầy đủ: `docs/project/architecture.md`.

## Cấu trúc hiện tại (05-12-2026, lane extension đã gỡ hẳn, chỉ còn nguồn Legado)

```text
Extransion-TTC/                        78 file / 54 902 387 B
├── sources.json                       array 19 book source — sinh bằng catalog.py build (292 433 B)
├── legado/                            LANE 1: 52 file / 532 767 B
│   ├── skill/                         MỘT folder skill Legado: 27 file / 200 492 B
│   ├── books/                         19 nguồn sách + README: 20 file / 289 105 B
│   └── rss/                           2 nguồn RSS + sources.json + README: 4 file / 40 282 B
├── docs/                              6 file / 39 097 B
├── scripts/                           5 file / 19 766 B (catalog.py + stv_*)
├── .agents/                           2 file / 9 283 B (AGENTS.md, behavior-rules.md)
├── memory/                            4 file / 53 369 B — log lịch sử
└── dict.zip + Name.txt, PhienAm.txt, Pronouns.txt, VietPhrase.txt, novela-ner-model-d10.zip
                                       dữ liệu NLP của app, giữ nguyên ở root
```

Cập nhật 09-12-2026 (không viết đè lên cây trên vì glyph khung U+2500–U+257F bị cấm trong dòng thêm của commit):
`legado/skill` = **27 file / 235 541 B** (`experience.md` tới §25, mục kế tiếp §26); lane mới `legado/fixtures` =
**4 file / 7 830 B**; cả lane `legado` = **56 file / 575 646 B**; cả repo = **82 file / 54 945 266 B**.

## Luồng

- Book: `legado/books/<slug>.json` → `python3 scripts/catalog.py build` → `sources.json` ở root (array đúng số file).
- RSS: `legado/rss/<slug>.json` (object, không phải array) → `legado/rss/sources.json` (array 2 phần tử).
- Import hàng loạt: `sources.json` / `legado/rss/sources.json` là file nhập khẩu, deep link hoặc POST `/saveBookSources`.
- Không còn catalog extension nào ở root; app chỉ nạp hai loại file aggregate nói trên.

## Đã xoá / đã đổi tên / đã dựng lại

- `ext-novela/`, script CLI đóng gói extension cũ, `sources/` mock, `scratch/` (trước đó).
- 05-12: 194 zip + 194 icon + 91 file nguồn ext + folder `skill-tao-nguon-legado/` + 10 book + 3 RSS JSON +
  `plugin.json` + `sources.json` + `yckceo_sources.json` + `index.html` = **502 file / 17 427 611 B**
  (backup `backup/pre-cleanup-20261205`).
- 05-12: `extensions/` đổi tên thành thư mục lane extension; `.agents/skills/{legado-source-kit,creation,devtools}`
  → `legado/skill/`.
- 05-12: dựng lại `legado/books` (19 JSON / 284 812 B) và `legado/rss` (2 JSON / 18 948 B) từ
  `hongtrantiende/novela-md3` @ `eac542e88`.
- 05-12 lượt cuối: gỡ **cả** lane extension — thư mục kit + studio **393 file / 3 770 924 B**, tài liệu của nó
  **7 file / 27 974 B**, catalog root **208 B**, trang hướng dẫn đăng chợ **7 676 B**; bản trước khi xoá nằm ở tag
  `backup/pre-...-20261205` (commit `9051fcd`).

## Cảnh báo

- `sources.json` root là array book source, `legado/rss/sources.json` là array RSS source; từng file nguồn RSS phải là
  **object**.
- `ruleContent` RSS được phép **rỗng** (mở WebView) hoặc `@js:`; không nhận CSS/JSON thuần.
- `legado/books/skipped/` không được build vào aggregate.
- `catalog.py` không sinh `legado/rss/sources.json`; thêm hoặc gỡ RSS phải sửa tay file aggregate.
- Đổi tên lane `legado/` làm hỏng mọi deep link đã công bố; nếu buộc đổi thì sửa cả `scripts/catalog.py` và docs.
