# Extransion-TTC

Xưởng làm **nguồn đọc** cho VBook/Novela: extension VBook, book source và RSS source Legado, cùng dữ liệu cho tính năng
dịch trong app.

Ngày **05-12-2026** repo đã được dọn: **toàn bộ nguồn đã xuất bản bị xoá** — 502 file / 17 427 611 B, gồm 194 extension
(`extensions/zips/` + `extensions/icons/` + 91 file `extensions/sources/`), 11 book source và 4 file RSS trong `legado/`,
`plugin.json` (catalog 194 entry), `sources.json`, `yckceo_sources.json` (4 809 nguồn nhặt từ yckceo) và `index.html`.
Repo bây giờ chứa **cách làm nguồn**, không chứa nguồn. Muốn lấy lại bản cũ:

```bash
git fetch origin
git checkout backup/pre-cleanup-20261205      # hoac tag backup-pre-cleanup-20261205 (commit 5efb7b2d2)
```

## Cấu trúc hiện tại

```text
.agents/                     quy tắc agent + Master Memory Hub (AGENTS.md)
.agents/skills/              BA SKILL TAO NGUON LEGADO (noi bat dau)
docs/                        kien thuc du an: vbook/, legado/, project/
memory/                      log lich su agent (khong phai nguon chuan)
extensions/studio/           test / install / pack / scan / push cho extension VBook
scripts/catalog.py           build + validate catalog khi dung lai nguon
scripts/stv_*.mjs            script mot viec cho nguon Sang Tac Viet
dict.zip, Name.txt, PhienAm.txt, Pronouns.txt, VietPhrase.txt, novela-ner-model-d10.zip
                             du lieu ngon ngu nguyen trong app, giu nguyen o root
```

| Muốn làm gì | Mở file nào |
|---|---|
| Làm một nguồn Legado mới từ đầu | `.agents/skills/legado-source-kit/SKILL.md` |
| Tra cú pháp rule (`css`/`xpath`/`json`/`@js:`/`\|\|`/`&&`) | `.agents/skills/legado-source-creation/SKILL.md` |
| Test nguồn trên máy thật qua dịch vụ web | `.agents/skills/legado-source-devtools/SKILL.md` |
| Bài học các lượt trước (§1–§21) | `.agents/skills/legado-source-kit/experience.md` |
| Web khó: 403/challenge, TLS chết, captcha, chương VIP | `.agents/skills/legado-source-kit/references/11-hard-sites.md` |
| Đăng extension lên chợ vBook `vbookext.me` | `.agents/skills/legado-source-kit/references/12-vbook-publish.md` |
| Làm extension VBook | `docs/vbook/extensions.md` + `docs/vbook/testing.md` |

Base raw khi dựng lại catalog:

```text
https://raw.githubusercontent.com/hongtrantiende/Extransion-TTC/main
```

## Dựng lại nguồn

### Book source Legado

1. Đọc hết `.agents/skills/legado-source-kit/SKILL.md` rồi làm theo quy trình 8 bước (đo offline trước, qua máy sau).
2. Đặt file nguồn vào `legado/books/`, RSS vào `legado/rss/`.
3. Build + validate:
   ```bash
   python3 scripts/catalog.py build
   python3 scripts/catalog.py validate
   ```
4. Test thật bằng `bridge_debug.py` (đủ 5 key `URL` / `Nhãn::URL` / `++URL` / `=URL` / từ khoá) rồi mới publish.

### Extension VBook

1. Tạo thư mục `extensions/sources/<ext-id>/` với `plugin.json` (`{metadata, script}`) + `src/*.js`, JS chạy Rhino cũ
   nên **chỉ ES5**.
2. Test / đóng gói qua studio (cần `node_modules`, xem `extensions/studio/README.md`):
   ```bash
   cd extensions/studio && npm ci && cd ../..
   node extensions/studio/studio.js test <ext-id>
   node extensions/studio/studio.js pack <ext-id>
   ```
3. Thêm entry 9 khoá vào `plugin.json` root và copy icon vào `extensions/icons/` — studio không tự làm hai việc này.
4. Muốn hiện trên chợ `vbookext.me` thì phải lọt vào một `plugin.json` được `repository.json` của chủ site liệt kê:
   xem `references/12-vbook-publish.md`.

## Ghi chú

- `scripts/catalog.py validate` hiện báo thiếu catalog/zip/icon — **đúng** sau đợt dọn, chưa cần sửa.
- `extensions/studio/studio.js push` chạy `git add .` toàn repo; không dùng khi muốn commit chọn lọc.
- `dict.zip`, `VietPhrase.txt`, `Name.txt`, `PhienAm.txt`, `Pronouns.txt`, `novela-ner-model-d10.zip` là dữ liệu app tải
  về, **không** di chuyển khỏi root.
- `docs/` vẫn là nguồn kiến thức chuẩn; những chỗ trong `docs/` nói về `plugin.json`, `extensions/zips`, `legado/books`
  là mô tả layout cũ, giữ lại làm khuôn khi dựng lại.
