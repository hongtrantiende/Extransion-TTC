# Extransion-TTC

Xưởng làm **nguồn đọc** cho VBook/Novela, tổ chức thành **hai lane riêng biệt**:

| Lane | Chứa | Số đo (05-12-2026) |
|---|---|---|
| `legado/` | skill tạo nguồn + **19** book source + **2** RSS source (JSON dạng Legado) | **53 file / 546 962 B** |
| `vbook/` | bộ kit vBook-ext + studio + chỗ soạn extension + nơi chứa zip/icon phát hành | **393 file / 3 770 924 B** |

Ngày **05-12-2026** repo trải qua **ba** đợt:

1. **Dọn** (`622936d`): xoá **502 file / 17 427 611 B** nguồn đã xuất bản — 194 extension (194 zip trong
   `extensions/zips/` + 194 icon + 91 file `extensions/sources/`), **10** book source (286 789 B) và **2** RSS source
   (11 299 B) trong `legado/`, `plugin.json` (catalog 194 entry), `sources.json`, `yckceo_sources.json`
   (4 809 nguồn nhặt từ yckceo) và `index.html`.
2. **Tái cấu trúc thành hai lane** (`61eb567` + `33f1f97`): gộp 3 skill Legado về **một** folder `legado/skill/`,
   vendor nguyên trạng `kychitoge/vbook-ext` vào `vbook/skill/`, đổi `extensions/` thành `vbook/`.
3. **Dựng lại nguồn Legado** (lượt này, 05-12): copy **19** book source (**284 812 B**) + **2** RSS source
   (**18 948 B** + aggregate **19 177 B**) từ bản đã kiểm chứng bằng điện thoại trong repo
   `hongtrantiende/novela-md3`, build lại `sources.json` (**292 433 B**), nới luật `ruleContent` trong
   `scripts/catalog.py`. Lane vBook **vẫn trống có chủ đích**.

Bản trước đợt dọn còn nguyên để đối chiếu:

```bash
git fetch origin
git checkout backup/pre-cleanup-20261205      # hoac tag backup-pre-cleanup-20261205 (commit 5efb7b2d2)
```

## Cấu trúc

```text
legado/
  skill/                    MỘT thư mục skill Legado (28 file): hub SKILL.md, experience.md (§1–§23),
                            references/01–12, templates/, creation/, devtools/
  books/                    19 book source <slug>.json (284 812 B) + README.md
  rss/                      2 RSS source <slug>.json + sources.json (aggregate 2 phần tử, 19 177 B)
  README.md
vbook/
  skill/                    vendor kychitoge/vbook-ext, 383 file / 3 721 815 B (xem vbook/UPSTREAM.md)
  UPSTREAM.md               commit nguồn, số đo, quy ước dùng đúng, vấn đề giấy phép
  studio/                   5 file: test / install / pack / scan / push cho extension VBook
  sources/                  extension đang soạn (trống)
  zips/                     package phát hành <ext-id>.zip (trống)
  icons/                    icon <ext-id>.png (trống)
docs/                       tri thức dự án: legado/, vbook/, project/
memory/                     nhật ký agent theo thời điểm (không phải nguồn chuẩn)
scripts/catalog.py          build + validate cho cả hai lane
scripts/stv_*.mjs           script một việc cho nguồn Sang Tác Việt
plugin.json                 catalog vBook ở root ({metadata, data[]}) — data đang trống
sources.json                aggregate 19 book source Legado, sinh bằng `catalog.py build` (292 433 B)
dict.zip, Name.txt, PhienAm.txt, Pronouns.txt, VietPhrase.txt, novela-ner-model-d10.zip
                            dữ liệu ngôn ngữ nguyên trong app, giữ nguyên ở root
```

## Muốn làm gì → mở file nào

| Việc | Mở |
|---|---|
| Làm một nguồn Legado mới từ đầu | `legado/skill/SKILL.md` |
| Tra kho nguồn đang có (19 nguồn, 896 tab) | `legado/skill/references/09-source-inventory.md` |
| Tra cú pháp rule (`css`/`xpath`/`json`/`@js:`/`\|\|`/`&&`) | `legado/skill/creation/SKILL.md` |
| Test nguồn trên máy thật qua dịch vụ web | `legado/skill/devtools/SKILL.md` |
| Bài học các lượt trước (§1–§23) | `legado/skill/experience.md` |
| Web khó: 403/challenge, TLS chết, captcha, chương VIP | `legado/skill/references/11-hard-sites.md` |
| Đăng extension lên chợ vBook `vbookext.me` | `legado/skill/references/12-vbook-publish.md` |
| Hiểu/sửa book source đang có | `docs/legado/books.md` |
| Hiểu/sửa RSS source | `docs/legado/rss.md` |
| Làm extension vBook theo khuôn chuẩn | `vbook/skill/.agents/skills/vbook-extensions/SKILL.md` |
| Tra API runtime của extension vBook | `vbook/skill/.agents/skills/vbook-extensions/reference/extension-api.md` (114 842 B) |
| Test/pack extension theo luồng cũ | `vbook/studio/README.md` |
| Quy ước repo, thứ tự đọc của agent | `.agents/AGENTS.md` |

## Quy trình làm nguồn

### Book / RSS source Legado

1. Đọc hết `legado/skill/SKILL.md` rồi làm theo quy trình 8 bước (đo offline trước, qua máy sau).
2. Đặt file nguồn vào `legado/books/`, RSS vào `legado/rss/` (RSS phải tự thêm vào mảng `legado/rss/sources.json`).
3. Build + validate:
   ```bash
   python3 scripts/catalog.py build
   python3 scripts/catalog.py validate
   ```
   Kết quả mong đợi hiện tại: `OK: 0 errors, 0 warning(s)` với `books: 19 active`, `rss: 2 active`.
4. Test thật bằng `legado/skill/devtools/scripts/bridge_debug.py` (đủ 5 key `URL` / `Nhãn::URL` / `++URL` /
   `--URL` / từ khoá) rồi mới publish.

### Extension vBook (`vbook/`)

1. Tạo `vbook/sources/<ext-id>/` gồm `plugin.json` (`{metadata, script}`) + `src/*.js` + `icon.png`; JS chạy Rhino cũ
   nên **chỉ ES5**. Hoặc dùng CLI của kit: `cd vbook/skill && npm i && npm run ext:create`.
2. Test / đóng gói qua studio (cần `node_modules`, xem `vbook/studio/README.md`):
   ```bash
   cd vbook/studio && npm ci && cd ../..
   node vbook/studio/studio.js test <ext-id>
   node vbook/studio/studio.js pack <ext-id>
   ```
3. Thêm entry 9 khoá (`name, author, path, version, source, icon, description, type, locale`) vào `plugin.json` root
   và copy icon vào `vbook/icons/` — studio không tự làm hai việc này.
4. Muốn hiện trên chợ `vbookext.me` thì phải lọt vào một `plugin.json` được `repository.json` của chủ site liệt kê:
   xem `legado/skill/references/12-vbook-publish.md`.

Base raw khi dựng catalog:

```text
https://raw.githubusercontent.com/hongtrantiende/Extransion-TTC/main
```

## Ghi chú

- `sources.json` (root) là **aggregate của book source Legado**, không liên quan catalog vBook. Muốn import cả cụm:
  `legado://import/importonline?src=<raw URL>/sources.json`.
- Đường dẫn zip/icon trong catalog vBook **đã đổi** từ `.../extensions/...` sang `.../vbook/...` từ đợt tái cấu trúc
  05-12-2026; entry cũ trong bản backup vẫn trỏ `extensions/` nên chúng không còn tải được.
- `scripts/catalog.py validate` đã nới một luật: RSS được phép để `ruleContent` **rỗng có chủ đích** (để WebView mở
  trang gốc, nơi `preloadJs` gắn nút "+ Thêm vào kệ"); trước đây validator bắt buộc `@js:` nên cả hai nguồn hiện tại
  đều bị báo lỗi oan.
- `vbook/studio/studio.js push` chạy `git add .` toàn repo; không dùng khi muốn commit chọn lọc.
- `dict.zip` (**11 103 284 B**) cùng `VietPhrase.txt`, `Name.txt`, `PhienAm.txt`, `Pronouns.txt`,
  `novela-ner-model-d10.zip` là dữ liệu app tải về, **không** di chuyển khỏi root và **không** được xoá.
- `vbook/skill/` là bản copy nguyên trạng repo của người khác (repo gốc không có LICENSE) — chỉ đọc, đừng sửa.
