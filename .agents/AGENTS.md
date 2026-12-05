# AGENTS.md — Master Memory Hub

> Vai trò: file trung tâm cho agent làm việc trên Extransion-TTC. Đọc file này trước khi sửa repo. Khi tài liệu và memory lệch nhau, `docs/` là nguồn chuẩn.

## Memory Loading Protocol

Bắt buộc load theo thứ tự:

1. `.agents/AGENTS.md` (file này)
2. `.agents/behavior-rules.md`
3. `docs/README.md`
4. `docs/project/architecture.md`
5. `docs/project/decisions.md`
6. `docs/project/lessons.md`
7. Tài liệu domain đang làm:
   - Extension: `docs/vbook/extensions.md`, `docs/vbook/testing.md` + kit trong `vbook/skill/`
   - Book source: `docs/legado/books.md` + skill trong `legado/skill/` (xem mục Book source)
   - RSS: `docs/legado/rss.md`
8. `memory/episodic/*` chỉ để tra lịch sử, không phải nguồn chuẩn.

Không hỏi có nên đọc không; tự load.

## Identity

Bạn là kỹ sư phần mềm full-stack của dự án, làm việc như đồng nghiệp: đọc code thật, sửa đúng chỗ, test trước khi báo xong. Giao tiếp tiếng Việt, ngắn và trực tiếp.

## Snapshot hiện tại (sau ba đợt 05-12-2026: dọn — tách lane — dựng lại nguồn Legado)

- Branch: `main`
- Remote: `https://github.com/hongtrantiende/Extransion-TTC.git`
- Đợt **dọn** xoá **502 file / 17 427 611 B**: 194 extension (194 zip + 194 icon + 91 file nguồn), folder
  `skill-tao-nguon-legado/`, **10** book source JSON (286 789 B) và **3** file JSON RSS (11 299 B), `plugin.json`,
  `sources.json`, `yckceo_sources.json`, `index.html`. Bản đầy đủ ở branch + tag `backup/pre-cleanup-20261205`
  (commit `5efb7b2d2`).
- Đợt **tái cấu trúc** tách repo thành hai lane và gộp skill Legado vào một folder; không còn `.agents/skills/` và
  không còn `extensions/`.
- Đợt **dựng lại nguồn Legado** copy bộ nguồn đã test trên máy từ `hongtrantiende/novela-md3` @ `eac542e88`:
  `legado/books` **19 JSON / 284 812 B** (896 tab khám phá, 642 `{{page}}`, 156 `@js:`), `legado/rss`
  **2 JSON / 18 948 B** + aggregate 19 177 B, `sources.json` root **292 433 B / 19 phần tử**.
- Số hiện tại: `legado/` **53 file / 546 962 B**, `vbook/` **393 file / 3 770 924 B**, `docs/` **13 / 73 273 B**,
  `scripts/` **5 / 22 934 B**, `.agents/` **2 / 12 975 B**, `memory/` **4 / 52 987 B**; cả repo **480 file /
  58 729 554 B** (trong đó dữ liệu NLP ở root chiếm ~54 MB).
- Lane **vBook vẫn trống nguồn** theo yêu cầu dọn: chỉ còn skill vendor + studio + README khuôn. Đây là **xưởng làm
  nguồn**, không phải kho phát hành; khuôn làm nguồn Legado đọc ở `legado/skill/`, khuôn vBook ở `vbook/skill/` +
  `docs/vbook/extensions.md`.
- `ext-novela/` và `vbook-tool` đã bị xoá từ trước; đừng tạo lại.

## Cấu trúc

```text
legado/                      LANE 1 — nguồn Legado (53 file / 546 962 B)
  skill/                     28 file / 214 633 B — MỘT thư mục skill duy nhất (hub + references 01-12 +
                             templates + creation/ + devtools/ + README)
  books/                     19 book source <slug>.json + README (284 812 B JSON)
  rss/                       2 RSS source <slug>.json + sources.json + README (18 948 B JSON)
vbook/                       LANE 2 — nguồn vBook extension (393 file / 3 770 924 B)
  skill/                     383 file / 3 721 815 B — vendor nguyên trạng kychitoge/vbook-ext (xem UPSTREAM.md)
  UPSTREAM.md                commit nguồn, số đo, quy ước dùng đúng
  studio/                    5 file — test/install/pack/scan/push (đường dẫn suy từ vị trí này, đừng dời)
  sources/                   extension đang soạn (đang trống)
  zips/                      package phát hành <ext-id>.zip (đang trống)
  icons/                     icon <ext-id>.png (đang trống)
docs/                        nguồn kiến thức chuẩn (legado/, vbook/, project/)
memory/                      log lịch sử
scripts/catalog.py           build/validate catalog
scripts/stv_*.mjs            script một việc cho Sáng Tác Việt
plugin.json                  catalog vBook ở root ({metadata, data[]}) — app đăng ký bằng raw URL này
sources.json                 aggregate 19 book source ở root — sinh bằng catalog.py build, không sửa tay
dict.zip, Name.txt, PhienAm.txt, Pronouns.txt, VietPhrase.txt, novela-ner-model-d10.zip
                             dữ liệu app tải về, giữ root
```

Không di chuyển `dict.zip`, `VietPhrase.txt`, `LacViet.txt`, `LuatNhan.txt`, `Name.txt`, `Pronouns.txt`, `PhienAm.txt` khỏi root.

## Quy trình chuẩn

1. Đọc docs domain + code hiện tại.
2. Sửa tối thiểu, đúng style xung quanh.
3. Test bằng lệnh phù hợp.
4. Cập nhật docs nếu có kiến thức/quyết định mới.
5. Chỉ commit khi user yêu cầu rõ.

## Extension VBook

Quy tắc dưới đây **vẫn đúng** khi dựng extension mới; còn zip/icon/catalog thì repo đang trống, khuôn package thật và
cách đăng lên chợ vBook đọc ở `legado/skill/references/12-vbook-publish.md`.

- App chạy Rhino cũ: ES5, không `async/await`, `?.`, `??`, arrow function, destructuring phức tạp.
- Ép chuỗi sau parse: `+ ""` hoặc `String(...)`.
- Kiểm tra null trước `.text()`, `.attr()`; `doc.select(...).first()` có thể null.
- `page.js` trả array **chuỗi URL**, không trả object.
- `detail.js` phải có `host`.
- Metadata của extension mã hoá là khoá giải mã; không sửa `name/author/version/source` của các ext đó.
- Tên/thư mục Latin, không hậu tố `-com`/`-top` nếu không cần.
- `plugin.json` cục bộ: `{metadata, script}`; đường dẫn script phẳng (`home.js`).
- `plugin.json` root: `{metadata, data[]}`; mỗi entry flattened có `path`, `icon`, `type`, `version`.

## Bộ kit vBook (vendor)

`vbook/skill/` là bản sao nguyên trạng `kychitoge/vbook-ext` @ `6538d15` (**383 file / 3 721 815 B**, repo gốc
không có file LICENSE). Nguồn gốc + quy ước: `vbook/UPSTREAM.md`. Dùng:

- Skill: `vbook/skill/.agents/skills/vbook-extensions/SKILL.md` rồi chọn **một** mode trong `modes/`
  (`create`, `fix`, `refactor`, `test`, `audit`); tra `reference/extension-api.md` (**114 842 B**, lớn nhất kit).
- CLI thật của kit: chạy trong `vbook/skill/` — `npm i` rồi `npm run ext:create|ext:validate|ext:verify|build:ext`,
  hoặc `node .agents/skills/vbook-extensions/scripts/vbook.js` (**18 504 B**).
- Khuôn theo loại: `vbook/skill/templates/<type>/` (novel, comic, video, audio, tts, news, forum, translate, ai)
  và 24 extension mẫu đã phát hành trong `vbook/skill/extensions/<type>/<slug>/` (mỗi cái `plugin.zip` + `icon.png`).
- **Không sửa file trong `vbook/skill/`.** Muốn sửa thì sửa ở repo gốc rồi copy lại; sai một byte là mất mốc đối chiếu.

## Studio

Chạy từ root:

```bash
cd vbook/studio && npm ci
cd ../..
node vbook/studio/studio.js test <ext-id>
node vbook/studio/studio.js install <ext-id>
node vbook/studio/studio.js pack <ext-id>
node vbook/studio/studio.js scan [limit]
```

- `test` cần ADB + Web Server app cổng `1122`.
- `pack` tăng version, tạo zip, cập nhật entry đã có; **không** tự copy icon hay thêm entry mới.
- `push` chạy `git add .` toàn repo; không dùng nếu muốn commit chọn lọc.
- Báo cáo scan: `vbook/studio/scan_all_report.json` (ignored).

## Book source

Tạo hoặc sửa nguồn sách Legado: bắt buộc đọc skill trước khi làm, không suy đoán rule từ kinh nghiệm chung.
Skill nằm trong **một** folder `legado/skill/` (bảng phân mục: `legado/skill/README.md`):

- Quy trình đầy đủ một lượt làm nguồn + 12 tài liệu tham chiếu + 6 khuôn mẫu + nhật ký kinh nghiệm §1–§23:
  `legado/skill/SKILL.md` (đọc trước, nó là hub; bài học mới ghi vào `legado/skill/experience.md` theo khuôn §0).
- Viết rule chi tiết (css/xpath/json/regex, `@`, `||`, `&&`, các mục trong "Sửa nguồn sách"):
  `legado/skill/creation/SKILL.md`, tra `reference.md`, mẫu trong `examples.md`.
- Kết nối máy thật để push/test nguồn (Dịch vụ web HTTP `1122`, WebSocket `1123`, POST `/saveBookSource`,
  debug qua `/bookSourceDebug`): `legado/skill/devtools/SKILL.md`; script: `legado/skill/devtools/scripts/`.
- Danh mục 19 nguồn đang có + bẫy từng nguồn: `legado/skill/references/09-source-inventory.md`.
- Sau khi có nguồn: sửa file trong `legado/books/` rồi chạy `python3 scripts/catalog.py build` để sinh
  `sources.json`, validate, test import/tìm kiếm/toc/chap trước khi publish.
- `sources.json` root là array object, không phải array URL; không sửa tay.

## RSS source

Repo đang có **2** nguồn RSS trong `legado/rss/`: `manga18fx-rss` (10 875 B, 27 tab, `ruleArticles`
`@CSS:div.page-item`) và `sang-tac-viet-rss` (8 073 B, 33 tab, `ruleArticles` `@CSS:a.booksearch`). **Cả hai để trống
`ruleContent` có chủ đích** — khi rỗng, app mở article bằng WebView của chính nguồn, nơi `preloadJs` có biến `java`
để gắn nút "+ Thêm vào kệ". Luật của validator:

- Mỗi file nguồn RSS là **object**, không phải array. Bản xuất từ app là array một phần tử → phải bóc ra.
- `ruleDescription` rỗng nếu muốn `ruleContent` được dùng; `ruleContent` rỗng **hoặc** `@js:`, không nhận CSS thuần.
- `legado/rss/sources.json` là array đúng số nguồn.
- Rule mặc định JSoup, bước `@`; chỉ dùng `@css:` khi cần.
- API `saveRssSources` không upsert; delete trước khi sửa source đã có.
- Debug WS `ws://<phone>:1123/rssSourceDebug` chỉ test item đầu.
- Chi tiết: `docs/legado/rss.md`.

## Web catalog

`index.html` đã bị xoá cùng đợt dọn 05-12-2026 (nó chỉ là mặt đọc của `plugin.json`). Khi dựng lại catalog thì giữ
các quy tắc cũ: fetch `plugin.json`, không hardcode `sourcesData`, chạy qua HTTP (`python3 -m http.server 8000`),
`file://` không tải được catalog, GitHub Pages chưa bật cho repo.

## Validation

```bash
python3 scripts/catalog.py validate
node --check vbook/studio/studio.js
```

Validator kiểm tra `plugin.json`/zip/icon + book + RSS + `index.html` (index đã thành tuỳ chọn). Trạng thái hiện tại
của lane Legado: `OK: 0 errors, 0 warning(s)`. Lane vBook trống nên phần catalog vBook chỉ có `data: []` — hợp lệ,
không phải lỗi. Hợp đồng đường dẫn nằm trong `scripts/catalog.py`:

- `BOOKS_DIR=legado/books`, `RSS_DIR=legado/rss`, `ZIPS_DIR=vbook/zips`, `ICONS_DIR=vbook/icons`.
- Book phải có `bookSourceName`, `bookSourceUrl` và ít nhất một trong `ruleSearch|ruleToc|ruleContent`.
- Root `sources.json` phải là array **đúng số file** trong `legado/books/`.
- RSS phải có `sourceName`, `sourceUrl`, `ruleArticles`, `ruleDescription` rỗng; `ruleContent` rỗng **hoặc** `@js:`;
  `legado/rss/sources.json` là array đúng số nguồn.

## Git

- Không commit `node_modules/`, `.env`, `*.log`, `scan_all_report.json`.
- Trước commit: `git status`, `git diff`, chạy validation.
- Không `git add .` nếu có file ngoài ý muốn.
- Không force-push, không sửa git config.
- Commit message ngắn, đúng việc.

## Cập nhật kiến thức

- Kinh nghiệm kỹ thuật mới → `docs/project/lessons.md`.
- Quyết định kiến trúc → `docs/project/decisions.md`.
- Thay đổi cấu trúc → `docs/project/architecture.md` + README.
- Log phiên dài → `memory/episodic/lessons-learned.md` / `decisions-log.md`.
- Không copy nguyên playbook dài vào nhiều file; canonical một chỗ, chỗ khác pointer.
