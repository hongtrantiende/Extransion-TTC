# Extransion-TTC

Xưởng làm **nguồn đọc** cho VBook/Novela, tổ chức thành hai lane riêng biệt.

Hiện trạng 05-12-2026: lane `legado/` có **19** book source (**284 812 B**) và **2** RSS source (**18 948 B**);
lane `vbook/` **vẫn trống có chủ đích**, chỉ còn bộ kit vendor và studio.

## Cấu trúc

```text
legado/
  skill/                     MỘT thư mục skill Legado (28 file / 214 633 B): hub, experience.md,
                             references/01-12, templates/, creation/, devtools/
  books/                     19 book source <slug>.json       (284 812 B) + README
  rss/                       2 RSS source <slug>.json         (18 948 B) + sources.json (mảng 2)
vbook/
  skill/                     vendor kychitoge/vbook-ext, 383 file / 3 721 815 B (xem vbook/UPSTREAM.md)
  UPSTREAM.md                commit nguồn, số đo, quy ước dùng đúng, vấn đề giấy phép
  studio/                    5 file: test / install / pack / scan / push cho extension VBook
  sources/                   extension đang soạn              ( đang trống )
  zips/                      package phát hành <ext-id>.zip    ( đang trống )
  icons/                     icon <ext-id>.png                ( đang trống )
docs/                        kien thuc du an: legado/, vbook/, project/  (13 file / 73 273 B)
memory/                      log lich su agent (khong phai nguon chuan)
scripts/catalog.py           build + validate catalog
scripts/stv_*.mjs            script mot viec cho nguon Sang Tac Viet
plugin.json                  catalog vBook ở root ({metadata, data[]}) — bản dựng lại đang trống data
sources.json                 aggregate book source ở root — 19 phần tử / 292 433 B, sinh bằng `catalog.py build`
dict.zip, Name.txt, PhienAm.txt, Pronouns.txt, VietPhrase.txt, novela-ner-model-d10.zip
                             du lieu ngon ngu nguyen trong app, giu nguyen o root
```

## Muốn làm gì → mở file nào

| Việc | Mở |
|---|---|
| Làm một nguồn Legado mới từ đầu | `legado/skill/SKILL.md` |
| Tra kho nguồn đang có (19 nguồn, 896 tab, bẫy từng nguồn) | `legado/skill/references/09-source-inventory.md` |
| Tra cú pháp rule (`css`/`xpath`/`json`/`@js:`/`\|\|`/`&&`) | `legado/skill/creation/SKILL.md` |
| Test nguồn trên máy thật qua dịch vụ web | `legado/skill/devtools/SKILL.md` |
| Bài học các lượt trước (§1–§23) | `legado/skill/experience.md` |
| Hiểu/sửa book source đang có | `docs/legado/books.md` |
| Hiểu/sửa RSS source | `docs/legado/rss.md` |
| Web khó: 403/challenge, TLS chết, captcha, chương VIP | `legado/skill/references/11-hard-sites.md` |
| Đăng extension lên chợ vBook `vbookext.me` | `legado/skill/references/12-vbook-publish.md` |
| Làm extension vBook theo khuôn chuẩn | `vbook/skill/.agents/skills/vbook-extensions/SKILL.md` |
| Tra API runtime của extension vBook | `vbook/skill/.agents/skills/vbook-extensions/reference/extension-api.md` (114 842 B) |
| Test/pack extension theo luồng cũ | `vbook/studio/README.md` |
| Quy ước repo, thứ tự đọc của agent | `.agents/AGENTS.md` |

## Dựng lại nguồn

### Book source Legado (`legado/`)

1. Đọc hết `legado/skill/SKILL.md` rồi làm theo quy trình 8 bước (đo offline trước, qua máy sau).
2. Đặt file nguồn vào `legado/books/`, RSS vào `legado/rss/` (RSS phải tự thêm vào mảng `legado/rss/sources.json`;
   từng file nguồn RSS phải là **object**, không phải mảng).
3. Build + validate:
   ```bash
   python3 scripts/catalog.py build
   python3 scripts/catalog.py validate
   ```
   Kết quả mong đợi hiện tại: `OK: 0 errors, 0 warning(s)` với `books: 19 active`, `rss: 2 active`.
4. Test thật bằng `legado/skill/devtools/scripts/bridge_debug.py` (đủ 5 key `URL` / `Nhãn::URL` / `++URL` / `--URL` /
   từ khoá) rồi mới publish.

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

Base raw khi dựng lại catalog:

```text
https://raw.githubusercontent.com/hongtrantiende/Extransion-TTC/main
```

## Ghi chú

- `dict.zip` (**11 103 284 B**) cùng `VietPhrase.txt`, `Name.txt`, `PhienAm.txt`, `Pronouns.txt`,
  `novela-ner-model-d10.zip` là dữ liệu app tải về — **không** di chuyển khỏi root, **không** xoá.
- `vbook/skill/` là bản copy nguyên trạng repo của người khác (repo gốc không có LICENSE) — chỉ đọc, đừng sửa.
