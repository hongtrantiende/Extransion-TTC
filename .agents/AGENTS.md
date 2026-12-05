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

## Snapshot hiện tại (sau đợt dọn 05-12-2026)

- Branch: `main`
- Remote: `https://github.com/hongtrantiende/Extransion-TTC.git`
- **Repo không còn chứa nguồn nào.** Toàn bộ 194 extension (zip + icon + 91 file `vbook/sources/`), 11 book source,
  4 file RSS, `plugin.json`, `sources.json`, `yckceo_sources.json`, `index.html` đã xoá: **502 file / 17 427 611 B**.
  Bản đầy đủ nằm ở branch `backup/pre-cleanup-20261205` và tag `backup-pre-cleanup-20261205` (commit `5efb7b2d2`).
- Còn lại sau đợt **tái cấu trúc 2 lane** cùng ngày: `legado/` (31 file / 215 523 B) và `vbook/` (393 file /
  3 770 924 B), cộng `docs/` (13 file / 63 194 B), `memory/` (4), `.agents/` (2), `scripts/` (5),
  dữ liệu ngôn ngữ ở root. Repo **không** còn folder `.agents/skills/` và không còn folder `extensions/`.
- Repo bây giờ là **xưởng làm nguồn**, không phải kho phát hành. Muốn phát hành lại thì dựng theo khuôn trong
  `legado/skill/` (Legado) và `vbook/skill/` + `docs/vbook/extensions.md` (vBook).
- `ext-novela/` và `vbook-tool` đã bị xoá từ trước; đừng tạo lại.

## Cấu trúc

```text
legado/                      LANE 1 — nguồn Legado
  skill/                     28 file / 211 383 B — MỘT thư mục skill duy nhất (hub + references 01-12 +
                             templates + creation/ + devtools/ + README)
  books/                     book source <slug>.json (đang trống)
  rss/                       RSS source <slug>.json + rss/sources.json (đang trống)
vbook/                       LANE 2 — nguồn vBook extension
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
sources.json                 aggregate book source ở root — sinh bằng catalog.py build, không sửa tay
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
- Sau khi có nguồn: dựng lại `legado/books/` rồi `python3 scripts/catalog.py build` để sinh `sources.json`,
  validate, test import/tìm kiếm/toc/chap trước khi publish.
- `sources.json` root là array object, không phải array URL; không sửa tay.

## RSS source

- `ruleDescription` rỗng nếu muốn `ruleContent` được dùng.
- Rule mặc định JSoup, bước `@`; chỉ dùng `@css:` khi cần.
- Báo Mới: 17 tab, desktop UA, parse `__NEXT_DATA__`, ảnh trong `bodys`.
- API `saveRssSources` không upsert; delete trước khi sửa source đã có.
- Debug WS chỉ test item đầu.

## Web catalog

`index.html` đã bị xoá cùng đợt dọn 05-12-2026 (nó chỉ là mặt đọc của `plugin.json`). Khi dựng lại catalog thì giữ
các quy tắc cũ: fetch `plugin.json`, không hardcode `sourcesData`, chạy qua HTTP (`python3 -m http.server 8000`),
`file://` không tải được catalog, GitHub Pages chưa bật cho repo.

## Validation

```bash
python3 scripts/catalog.py validate
node --check vbook/studio/studio.js
```

Validator kiểm tra plugin/zip/icon/book/RSS/index. **Hiện tại repo không còn catalog nên validate sẽ báo thiếu** —
đó là trạng thái đúng sau đợt dọn, không phải lỗi cần sửa. Kỳ vọng cũ (để tham chiếu khi dựng lại) nằm ở
branch/tag `backup/pre-cleanup-20261205`.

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
