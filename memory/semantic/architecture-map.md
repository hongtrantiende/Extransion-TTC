# Repository Architecture Map

Bản đồ nhanh. Nguồn chuẩn đầy đủ: `docs/project/architecture.md`.

## Cấu trúc hiện tại (05-12-2026, hai lane, nguồn Legado đã dựng lại)

```text
Extransion-TTC/                        480 file / 58 729 554 B
├── plugin.json                        catalog vBook {metadata, data[]} — data đang rỗng (208 B)
├── sources.json                       array 19 book source — sinh bằng catalog.py build (292 433 B)
├── legado/                            LANE 1: 53 file / 546 962 B
│   ├── skill/                         MỘT folder skill Legado: 28 file / 214 633 B
│   ├── books/                         19 nguồn sách + README: 20 file / 289 105 B
│   └── rss/                           2 nguồn RSS + sources.json + README: 4 file / 40 282 B
├── vbook/                             LANE 2: 393 file / 3 770 924 B
│   ├── skill/                         vendor kychitoge/vbook-ext @ 6538d15: 383 file / 3 721 815 B
│   ├── UPSTREAM.md                    commit nguồn + số đo + quy ước + LICENSE
│   ├── studio/                        5 file — test/install/pack/scan/push
│   └── sources/ zips/ icons/          đều trống, có README khuôn
├── docs/                              13 file / 73 273 B
├── scripts/                           5 file / 22 934 B (catalog.py + stv_*)
├── .agents/                           2 file / 12 975 B (AGENTS.md, behavior-rules.md)
├── memory/                            4 file / 52 987 B — log lịch sử
└── dict.zip + Name.txt, PhienAm.txt, Pronouns.txt, VietPhrase.txt, novela-ner-model-d10.zip
                                       dữ liệu NLP của app, giữ nguyên ở root
```

## Luồng

- Book: `legado/books/<slug>.json` → `python3 scripts/catalog.py build` → `sources.json` ở root (array đúng số file).
- RSS: `legado/rss/<slug>.json` (object, không phải array) → `legado/rss/sources.json` (array 2 phần tử).
- Extension: `vbook/sources/<id>/` → studio `pack` → `vbook/zips/<id>.zip` + entry trong `plugin.json` root.
- Import hàng loạt: `sources.json` / `legado/rss/sources.json` là file nhập khẩu, deep link hoặc POST `/saveBookSources`.
- Web catalog: `index.html` đã xoá; nếu dựng lại thì fetch `plugin.json`.

## Đã xoá / đã đổi tên / đã dựng lại

- `ext-novela/`, `vbook-tool/`, `sources/` mock, `scratch/` (trước đó).
- 05-12: 194 zip + 194 icon + 91 file nguồn ext + folder `skill-tao-nguon-legado/` + 10 book + 3 RSS JSON +
  `plugin.json` + `sources.json` + `yckceo_sources.json` + `index.html` = **502 file / 17 427 611 B**
  (backup `backup/pre-cleanup-20261205`).
- 05-12: `extensions/` → `vbook/`; `.agents/skills/{legado-source-kit,creation,devtools}` → `legado/skill/`.
- 05-12: dựng lại `legado/books` (19 JSON / 284 812 B) và `legado/rss` (2 JSON / 18 948 B) từ
  `hongtrantiende/novela-md3` @ `eac542e88`.

## Cảnh báo

- `plugin.json` root là object `{metadata, data[]}`, không phải array; `sources.json` root mới là array.
- `legado/rss/sources.json` là array, còn từng file nguồn RSS phải là **object**.
- `ruleContent` RSS được phép **rỗng** (mở WebView) hoặc `@js:`; không nhận CSS/JSON thuần.
- URL zip/icon phải là `.../main/vbook/zips/<id>.zip`; entry cũ trong backup trỏ `/main/extensions/` đã chết.
- `vbook/skill/` là vendor **chỉ đọc**, repo gốc không có LICENSE.
- `studio.js` suy mọi đường dẫn từ `__dirname`; dời `vbook/studio/` là hỏng luồng pack/install nếu không sửa hằng số.
- `legado/books/skipped/` không được build vào aggregate.
- Studio cần `npm ci` trước khi chạy; `scan_all_report.json` đã ignore.
