# Kiến trúc repo

## Mục tiêu

Một repo duy nhất phục vụ ba loại dữ liệu, tách **rạch ròi hai lane**:

1. **Book source + RSS source Legado** — JSON trong `legado/books/`, `legado/rss/`; aggregate ở `sources.json` (root)
   và `legado/rss/sources.json`. Kỹ năng làm nguồn đi kèm trong `legado/skill/`.
2. **Extension VBook/Novela** — source đang soạn trong `vbook/sources/`, package zip trong `vbook/zips/`, catalog
   `plugin.json` ở root; kit chuẩn của tác giả chợ vBook vendor trong `vbook/skill/`.
3. **Dữ liệu ngôn ngữ của app** — `dict.zip`, `VietPhrase.txt`, `Name.txt`, `PhienAm.txt`, `Pronouns.txt`,
   `novela-ner-model-d10.zip`, nằm ở root, **không di chuyển, không xoá**.

Root vẫn giữ các entry point cũ để app, link và thói quen sử dụng không bị phá.

## Cây hiện tại (sau ba đợt ngày 05-12-2026)

```text
Extransion-TTC/
├── plugin.json                  # catalog vBook: {metadata, data[]} — data đang trống (208 B)
├── sources.json                 # aggregate 19 book source Legado, sinh bằng catalog.py build
├── dict.zip                     # 11 103 284 B — dữ liệu app tải, KHÔNG xoá, KHÔNG dời
├── VietPhrase.txt               # 31 017 369 B
├── Name.txt                     #  7 233 451 B
├── novela-ner-model-d10.zip     #  4 430 000 B
├── PhienAm.txt                  #    165 998 B
├── Pronouns.txt                 #      1 170 B
├── legado/                      # LANE 1 — skill + nguồn Legado
│   ├── skill/                   # MỘT thư mục skill Legado duy nhất (28 file)
│   │   ├── SKILL.md             # hub
│   │   ├── experience.md        # §1–§23, mục kế tiếp §24
│   │   ├── references/          # 01–12 (09 = kiểm kê 19 nguồn)
│   │   ├── templates/           # 6 khuôn
│   │   ├── creation/            # cú pháp rule chi tiết (3 file)
│   │   ├── devtools/            # cầu nối máy thật (SKILL.md + 3 script)
│   │   └── README.md
│   ├── books/                   # 19 book source <slug>.json = 284 812 B + README
│   ├── rss/                     # 2 RSS source + sources.json (19 177 B) + README
│   └── README.md
├── vbook/                       # LANE 2 — kit vBook + studio (393 file / 3 770 924 B)
│   ├── skill/                   # vendor kychitoge/vbook-ext @ 6538d15 (383 file / 3 721 815 B)
│   ├── UPSTREAM.md              # nguồn gốc, số đo, quy ước, vấn đề LICENSE
│   ├── studio/                  # 5 file — test/install/pack/scan/push
│   ├── sources/                 # extension đang soạn (trống + README)
│   ├── zips/                    # package phát hành (trống + README)
│   └── icons/                   # icon catalog (trống + README)
├── docs/                        # tri thức dự án: project/, legado/, vbook/
├── memory/                      # 4 file / 52 987 B (nhật ký, không phải nguồn chuẩn)
├── scripts/                     # 5 file / 22 934 B (catalog.py + 4 script stv_*)
└── .agents/                     # 2 file / 12 975 B (AGENTS.md + behavior-rules.md)
```

Layout trước 05-12-2026 (để đọc `memory/episodic/` không bị hiểu sai): mọi thứ vBook nằm trong `extensions/`
(`extensions/{sources,zips,icons,studio}`), book/RSS đã ở `legado/{books,rss}` từ 2026-10-21, và ba skill Legado
tách thành `.agents/skills/legado-source-kit|creation|devtools/`. `memory/episodic/*` là nhật ký theo thời điểm nên
**giữ nguyên đường dẫn cũ**; kiến trúc hiện tại lấy theo file này.

## Data flow

### Book source Legado (đang chạy thật)

```text
legado/books/*.json              (19 file)
        │ python3 scripts/catalog.py build
        ▼
sources.json (root, array 19)
        │ deep link legado://import/importonline?src=<raw URL>/sources.json
        ▼
Legado / Novela
```

- `legado/books/skipped/` không được build vào aggregate.
- `sources.json` root là **array**, không phải object.
- `catalog.py build` **không** đụng tới RSS; `legado/rss/sources.json` phải cập nhật tay khi thêm hoặc gỡ nguồn RSS.

### RSS source Legado

```text
legado/rss/{manga18fx-rss,sang-tac-viet-rss}.json
        │ cập nhật tay sources.json (array đúng số nguồn)
        ▼
legado/rss/sources.json (array 2)
        │ deep link legado://import/rssSource?src=...
        ▼
Legado / Novela
```

- Mỗi RSS source là một object JSON. File export từ app thường là **mảng 1 phần tử** — khi đưa vào repo phải bóc
  ra object, nếu không validator báo "source must be an object" (đo thật 05-12: cả hai file RSS copy sang đều là mảng).
- Hợp đồng field: xem `legado/rss/README.md`.

### Extension vBook (lane đang trống)

```text
vbook/sources/<id>/        (nguồn đang soạn)
        │ studio pack
        ▼
vbook/zips/<id>.zip + vbook/icons/<id>.png
        │ studio / sửa tay
        ▼
plugin.json (root)
        │ app đọc raw GitHub
        ▼
VBook/Novela tải zip và cài extension
```

- App không đọc trực tiếp `vbook/sources/`.
- Bản trước đợt dọn: `plugin.json` là **object** `{metadata, data[]}` với `data` **194** entry; `extensions/zips/`
  194 zip + `extensions/icons/` 194 icon + 91 file trong `extensions/sources/`. Sau `622936d` chỉ còn
  `{metadata, data: []}` = **208 B**.
- Mỗi entry 9 khoá: `name, author, path, version, source, icon, description, type, locale`.
- `path`/`icon` là **URL tuyệt đối** tới raw GitHub — đổi tên folder làm mọi entry cũ mất tác dụng.

### Web catalog

`index.html` (28 698 B) đã xoá ngày 05-12-2026 cùng đợt dọn nguồn; validator coi là tuỳ chọn
(`index: khong ton tai ... bo qua`). Nếu dựng lại thì giữ hợp đồng cũ: `fetch('plugin.json')`, không hardcode
`sourcesData`, phải chạy qua HTTP (`file://` không ổn định với `fetch`).

## Entry point và hợp đồng dữ liệu

| File | Kiểu | Ai đọc |
|---|---|---|
| `plugin.json` | object `{metadata, data[]}` | app vBook, web |
| `sources.json` | array **19** book source | app Legado/Novela |
| `legado/rss/sources.json` | array **2** RSS source | app Legado/Novela |
| `legado/books/*.json`, `legado/rss/*.json` | object từng nguồn | người + validator |
| `dict.zip`, `*.txt`, `novela-ner-model-d10.zip` | dữ liệu từ điển/NLP | app tải từ root |

Không đổi kiểu của các file entry point nếu chưa kiểm tra lại app.

## URL và cache

```text
https://raw.githubusercontent.com/hongtrantiende/Extransion-TTC/main
```

- `plugin.json` được app tải qua raw GitHub; `sources.json` và từng file nguồn cũng vậy (deep link `importonline`).
- Zip/icon đi theo URL trong `plugin.json`, từ 05-12-2026 nằm dưới `vbook/` (trước đây `extensions/`).
- Raw GitHub có cache CDN; sau khi push, catalog có thể cần vài phút hoặc cần refresh cache.
- URL kiểu cũ `main/zips/...`, `main/icons/...`, `main/extensions/...` đã chết; không dùng lại.

## Điểm dễ vỡ

- Đổi `plugin.json` từ object sang array sẽ làm validator và web sai.
- Đổi tên folder lane (`legado/`, `vbook/`) khiến mọi URL trong catalog và trong docs cũ hỏng theo — sửa phải sửa
  cả `scripts/catalog.py`, `vbook/studio/studio.js` (hằng số suy từ `__dirname`) và `.gitignore`.
- `sources.json` mà lệch số phần tử so với `legado/books/*.json` là validate fail ngay (`catalog.py` so đếm).
- File RSS dạng mảng (export mặc định của app) phải bóc thành object trước khi bỏ vào `legado/rss/`.
- `legado/books/skipped/` nằm trong cây books nhưng không được build.
- `studio.js` cần `jszip`; chạy `npm ci` trong `vbook/studio/` trước khi dùng — và **soi diff `package.json` /
  `package-lock.json` trước khi commit**, vì npm tự nâng phiên bản (đã vấp 05-12).
- `studio.js` dùng sibling `../thienthucac-apk` khi có; nếu không có, nó fallback về `vbook/sources/`.
- `vbook/studio/studio.js push` chạy `git add .` toàn repo → không dùng khi commit chọn lọc.
