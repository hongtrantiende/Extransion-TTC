# Repository Architecture Map

Bản đồ nhanh. Nguồn chuẩn đầy đủ: `docs/project/architecture.md`.

## Cấu trúc hiện tại (05-12-2026, hai lane)

```text
Extransion-TTC/
├── plugin.json                  # {metadata, data[]} — catalog vBook, đang trống data
├── sources.json                 # array book source — đang []
├── legado/                      # LANE 1: 31 file / 215 523 B
│   ├── skill/                   # MỘT folder skill Legado: 28 file / 211 383 B
│   ├── books/                   # trống (11 file cũ đã xoá)
│   └── rss/                     # trống (4 file cũ đã xoá)
├── vbook/                       # LANE 2: 393 file / 3 770 920 B
│   ├── skill/                   # vendor kychitoge/vbook-ext @ 6538d15: 383 file / 3 721 815 B
│   ├── UPSTREAM.md              # commit nguồn + số đo + quy ước + LICENSE
│   ├── studio/                  # 5 file — test/install/pack/scan/push
│   ├── sources/ zips/ icons/    # đều trống, có README khuôn
├── docs/                        # 13 file / 63 194 B
├── scripts/                     # 5 file / 22 564 B (catalog.py + stv_*)
├── .agents/                     # 2 file / 8 865 B (AGENTS.md, behavior-rules.md)
└── memory/                      # 4 file / 50 256 B — log lịch sử
```

## Luồng

- Extension: `vbook/sources/<id>/` → studio `pack` → `vbook/zips/<id>.zip` + entry trong `plugin.json` root.
- Book: `legado/books/*.json` → `scripts/catalog.py build` → `sources.json`.
- RSS: `legado/rss/*.json` → `legado/rss/sources.json`.
- Web catalog: `index.html` đã xoá; nếu dựng lại thì fetch `plugin.json`.

## Đã xoá / đã đổi tên

- `ext-novela/`, `vbook-tool/`, `sources/` mock, `scratch/` (trước đó).
- 05-12: 194 zip + 194 icon + 91 file nguồn ext + 11 book + 4 RSS + `plugin.json` + `sources.json` +
  `yckceo_sources.json` + `index.html` = **502 file / 17 427 611 B** (backup `backup/pre-cleanup-20261205`).
- 05-12: `extensions/` → `vbook/`; `.agents/skills/{legado-source-kit,creation,devtools}` → `legado/skill/`.

## Cảnh báo

- `plugin.json` root là object `{metadata, data[]}`, không phải array.
- URL zip/icon phải là `.../main/vbook/zips/<id>.zip`; entry cũ trỏ `/main/extensions/` đã chết.
- `vbook/skill/` là vendor **chỉ đọc**, repo gốc không có LICENSE.
- `studio.js` suy mọi đường dẫn từ `__dirname`; dời `vbook/studio/` là hỏng luồng pack/install nếu không sửa hằng số.
- `legado/books/skipped/` không được build vào aggregate.
- Studio cần `npm ci` trước khi chạy; `scan_all_report.json` đã ignore.
