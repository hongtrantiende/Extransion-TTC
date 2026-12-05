# Kiến trúc repo

## Mục tiêu

Một repo duy nhất phục vụ ba loại dữ liệu:

1. **Extension VBook/Novela** — package zip + catalog `plugin.json`.
2. **Book source Legado** — JSON trong `legado/books/`, aggregate ở `sources.json`.
3. **RSS source Legado** — JSON trong `legado/rss/`, aggregate ở `legado/rss/sources.json`.

Root vẫn giữ các entry point cũ để app, link và thói quen sử dụng không bị phá.

## Cây hiện tại (sau tái cấu trúc 2 lane, 05-12-2026)

Repo tách **rạch ròi hai lane**, mỗi lane có chỗ chứa skill và chỗ chứa nguồn riêng:

```text
Extransion-TTC/
├── plugin.json                  # catalog vBook: {metadata, data[]} — đang trống data (208 B)
├── sources.json                 # aggregate book source — sinh bằng catalog.py build (3 B = [])
├── dict.zip                     # 11 103 284 B — dữ liệu app tải, KHÔNG xoá, KHÔNG dời
├── VietPhrase.txt               # 31 017 369 B
├── Name.txt                     #  7 233 451 B
├── novela-ner-model-d10.zip     #  4 430 000 B
├── PhienAm.txt                  #    165 998 B
├── Pronouns.txt                 #      1 170 B
├── legado/                      # LANE 1 (31 file / 215 523 B)
│   ├── skill/                   # MỘT thư mục skill Legado duy nhất (28 file / 211 383 B)
│   │   ├── SKILL.md             # hub
│   │   ├── experience.md        # §1-§22
│   │   ├── references/          # 01-12
│   │   ├── templates/           # 6 khuôn
│   │   ├── creation/            # cú pháp rule chi tiết (3 file)
│   │   ├── devtools/            # cầu nối máy thật (SKILL.md + 3 script)
│   │   └── README.md
│   ├── books/                   # book source <slug>.json (trống + README)
│   └── rss/                     # RSS source <slug>.json + sources.json (trống + README)
├── vbook/                       # LANE 2 (393 file / 3 770 920 B)
│   ├── skill/                   # vendor kychitoge/vbook-ext @ 6538d15 (383 file / 3 721 815 B)
│   ├── UPSTREAM.md              # nguồn gốc, số đo, quy ước, vấn đề LICENSE
│   ├── studio/                  # 5 file — test/install/pack/scan/push
│   ├── sources/                 # extension đang soạn (trống + README)
│   ├── zips/                    # package phát hành (trống + README)
│   └── icons/                   # icon catalog (trống + README)
├── docs/                        # 13 file / 63 194 B
├── memory/                      # 4 file / 50 256 B (log, không phải nguồn chuẩn)
├── scripts/                     # 5 file / 22 564 B (catalog.py + 4 script stv_*)
└── .agents/                     # 2 file / 8 865 B (AGENTS.md + behavior-rules.md)
```

Layout trước 05-12-2026 (để đọc `memory/episodic/` không bị hiểu sai): mọi thứ vBook nằm trong `extensions/`
(`extensions/{sources,zips,icons,studio}`), book/RSS đã ở `legado/{books,rss}` từ 2026-10-21, và ba skill Legado
tách thành `.agents/skills/legado-source-kit|creation|devtools/`. `memory/episodic/*` là nhật ký theo thời điểm nên
**giữ nguyên đường dẫn cũ**; kiến trúc hiện tại lấy theo file này.

## Data flow

### Extension

```text
vbook/sources/<id>/        (source, chỉ 5 ext)
        │ studio pack
        ▼
vbook/zips/<id>.zip + vbook/icons/<id>.png
        │ studio cập nhật
        ▼
plugin.json (root)
        │ app đọc raw GitHub
        ▼
VBook/Novela tải zip và cài extension
```

- App không đọc trực tiếp `vbook/sources/`.
- `plugin.json` root là **object** có `metadata` và `data`; `data` là array 193 entry.
- Mỗi entry chứa `path` (zip URL), `icon` (icon URL), `type`, `locale`, `version` và metadata hiển thị.
- 188 extension chỉ tồn tại dưới dạng zip; muốn sửa phải giải nén vào `vbook/sources/`.

### Book source

```text
legado/books/*.json             (5 file thật)
        │ python3 scripts/catalog.py build
        ▼
sources.json (root, array 5)
        │ deep link bookSource/importonline
        ▼
Legado
```

- `legado/books/skipped/` không được build vào aggregate.
- `sources.json` root là array, không phải object.

### RSS source

```text
legado/rss/{baomoi,truyenqq}.json
        │ cập nhật tay sources.json
        ▼
legado/rss/sources.json (array 2)
        │ deep link rssSource
        ▼
Legado
```

- Mỗi RSS source là một object JSON.
- Aggregate phải là array các object source, không phải array URL.

### Web catalog

`index.html` (28 698 B) đã xoá ngày 05-12-2026 cùng đợt dọn nguồn. Nếu dựng lại thì giữ nguyên hợp đồng cũ:

```text
index.html
  fetch('plugin.json')
  render card + deep link legado://import/extension?src=...
```

- Không còn `sourcesData` hardcode.
- Phải chạy qua HTTP vì `fetch` không hoạt động ổn định với `file://`.
- Không có build step; sửa HTML là có hiệu lực ngay.

## Entry point và hợp đồng dữ liệu

| File | Kiểu | Ai đọc |
|---|---|---|
| `plugin.json` | object `{metadata, data[]}` | app, web |
| `sources.json` | array book source | app |
| `legado/rss/sources.json` | array RSS source | app |
| `index.html` | HTML tĩnh | người dùng |
| `dict.zip`, `*.txt` | dữ liệu từ điển | app |

Không đổi kiểu của các file entry point nếu không kiểm tra lại app.

## URL và cache

Raw base:

```text
https://raw.githubusercontent.com/hongtrantiende/Extransion-TTC/main
```

- `plugin.json` được app tải qua raw GitHub.
- Zip/icon đi theo URL trong `plugin.json`, từ 05-12-2026 nằm dưới `vbook/` (trước đây là `extensions/`).
- Raw GitHub có cache CDN; sau khi push, catalog có thể cần vài phút hoặc cần refresh cache.
- URL trực tiếp kiểu cũ `main/zips/...` và `main/icons/...` đã chết; không dùng lại.

## Điểm dễ vỡ

- Đổi `plugin.json` từ object sang array sẽ làm validator và web sai.
- Xoá `zips/-1.zip` sẽ làm `m.xtyxsw.org` hỏng; file này là placeholder hợp lệ.
- Tất cả extension đều có icon PNG; web vẫn fallback khi ảnh lỗi tải.
- `legado/books/skipped/` nằm trong cây books nhưng không được build.
- `index.html` mở bằng `file://` sẽ báo lỗi tải catalog.
- `studio.js` cần `jszip`; chạy `npm ci` trong `vbook/studio/` trước khi dùng.
- `studio.js` dùng sibling `../thienthucac-apk` khi có; nếu không có, nó fallback về `vbook/sources/`.
