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
   - Book source: `docs/legado/books.md` + skill trong `legado/skill/` (xem mục Book source)
   - RSS: `docs/legado/rss.md`
   - Web phim (chống cào, bảng vá hiện trạng): `docs/phim/chong-cao-nguon-phim.md`, `docs/phim/bang-va-hien-trang.md`
8. `memory/episodic/*` chỉ để tra lịch sử, không phải nguồn chuẩn.

Không hỏi có nên đọc không; tự load.

## Identity

Bạn là kỹ sư phần mềm full-stack của dự án, làm việc như đồng nghiệp: đọc code thật, sửa đúng chỗ, test trước khi báo xong. Giao tiếp tiếng Việt, ngắn và trực tiếp.

## Snapshot hiện tại (sau bốn đợt 05-12-2026: dọn — tách lane — dựng lại nguồn Legado — gỡ hẳn lane extension)

- Branch: `main`
- Remote: `https://github.com/hongtrantiende/Extransion-TTC.git`
- Đợt **dọn** xoá **502 file / 17 427 611 B**: 194 extension (194 zip + 194 icon + 93 file nguồn), folder
  `skill-tao-nguon-legado/`, **10** book source JSON (286 789 B) và **3** file JSON RSS (11 299 B), `plugin.json`,
  `sources.json`, `yckceo_sources.json`, `index.html`. Bản đầy đủ ở branch + tag `backup/pre-cleanup-20261205`
  (commit `5efb7b2d2`).
- Đợt **tái cấu trúc** tách repo thành hai lane và gộp skill Legado vào một folder; không còn `.agents/skills/` và
  không còn `extensions/`.
- Đợt **dựng lại nguồn Legado** copy bộ nguồn đã test trên máy từ `hongtrantiende/novela-md3` @ `eac542e88`
  (bộ số dưới đây là hiện trạng **trước** khi thêm `hongguoduanju`, xem dòng "Nguồn hiện có" ở dưới):
  `legado/books` **21 JSON / 346 445 B** (974 tab khám phá, 714 `{{page}}`, 209 `@js:`), `legado/rss`
  **2 JSON / 18 948 B** + aggregate 19 177 B, `sources.json` root **354 516 B / 21 phần tử**.
- Đợt **gỡ lane extension** xoá sạch thư mục kit + studio (**393 file / 3 770 924 B**), tài liệu của nó trong
  `docs/` (**7 file / 27 974 B**), catalog root `{metadata, data[]}` (**208 B**) và trang hướng dẫn đăng chợ
  (**7 676 B**); bản trước khi gỡ giữ ở tag backup `backup/pre-...-20261205` ngay trước commit này.
- Đợt **10-12** thêm lane tài liệu mới `docs/phim/` **2 file / 63 979 B**: `chong-cao-nguon-phim.md` (10 lớp chống
  cào nguồn phim) và `bang-va-hien-trang.md` (bảng vá hiện trạng web phim, 16 mục, đo thụ động phía client). Chỉ thêm
  docs, không đụng lane Legado nên số nguồn/tab/khối `@js:` giữ nguyên.
- Số hiện tại (đo 14-12, sau hai lượt thêm nguồn 13-12 và 14-12; nền 09-12: đồng bộ kit từ `novela-md3` @ `219b8a74e`, tách
  `sang-tac-viet` thành nguồn Việt + nguồn chữ Hán, thêm lane `legado/fixtures/` **4 file / 7 830 B** và mirror
  `sayhentai` từ DB máy): `legado/` **67 file /
  1 075 817 B**, `docs/` **8 / 191 685 B**, `scripts/` **5 / 19 766 B**, `.agents/` **2 /
  11 538 B**, `memory/` **4 / 161 874 B**; cả repo **95 file / 55 995 910 B**
  (trong đó dữ liệu NLP ở root chiếm ~54 MB).
- Nguồn hiện có: **30** book source = **1304** tab khám phá tĩnh, **916** chỗ `{{page}}` trong
  `exploreUrl` (toàn file **943**), **304** khối `@js:` — đếm cả chuỗi `@js:` lẫn thẻ `<js>`
  (định nghĩa
  số tab xem `experience.md` §31; số đo lấy từ `references/09-source-inventory.md`). `sources.json` root
  **577 601 B / 30 phần tử**.
- Repo chỉ còn hai lane dữ liệu: book source và RSS source cho app Legado/Novela. Đây là **xưởng làm nguồn
  Legado**, không phải kho phát hành extension; khuôn làm nguồn đọc ở `legado/skill/`.
- Folder tool trung gian và script CLI từng copy sang từ repo khác đã bị xoá hẳn; đừng tạo lại.

## Cấu trúc

```text
legado/                      LANE 1 — nguồn Legado (67 file / 1 075 817 B, đo lại 14-12)
  skill/                     27 file / 426 908 B — MỘT thư mục skill duy nhất (hub + references 01-11 +
                             templates + creation/ + devtools/ + README); đồng bộ từ novela-md3 @ 219b8a74e
  books/                     30 book source <slug>.json + README (570 753 B JSON)
  rss/                       2 RSS source <slug>.json + sources.json + README (18 948 B JSON)
  fixtures/                  4 file / 7 830 B — ket qua do that qua cau noi tren dien thoai (09-12)
docs/                        nguồn kiến thức chuẩn (legado/, project/, phim/)
memory/                      log lịch sử
scripts/catalog.py           build/validate nguồn Legado
scripts/stv_*.mjs            script một việc cho Sáng Tác Việt
sources.json                 aggregate 26 book source ở root — sinh bằng catalog.py build, không sửa tay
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

## Book source

Tạo hoặc sửa nguồn sách Legado: bắt buộc đọc skill trước khi làm, không suy đoán rule từ kinh nghiệm chung.
Skill nằm trong **một** folder `legado/skill/` (bảng phân mục: `legado/skill/README.md`):

- Quy trình đầy đủ một lượt làm nguồn + 11 tài liệu tham chiếu + 6 khuôn mẫu + nhật ký kinh nghiệm §1–§38:
  `legado/skill/SKILL.md` (đọc trước, nó là hub; bài học mới ghi vào `legado/skill/experience.md` theo khuôn §0).
- Viết rule chi tiết (css/xpath/json/regex, `@`, `||`, `&&`, các mục trong "Sửa nguồn sách"):
  `legado/skill/creation/SKILL.md`, tra `reference.md`, mẫu trong `examples.md`.
- Kết nối máy thật để push/test nguồn (Dịch vụ web HTTP `1122`, WebSocket `1123`, POST `/saveBookSource`,
  debug qua `/bookSourceDebug`): `legado/skill/devtools/SKILL.md`; script: `legado/skill/devtools/scripts/`.
- Danh mục 30 nguồn đang có + bẫy từng nguồn: `legado/skill/references/09-source-inventory.md`.
- Nguồn `novel-sound` là ngoại lệ duy nhất không fetch web: nó gọi HTTP API vòng trong máy `127.0.0.1:18921` của
  app khác đang chạy trên thiết bị, nên chỉ đo được trên máy thật và chỉ sống khi app kia ở tiền canh; từ khoá
  Tìm kiếm và Khám phá phải là chữ Hán nên lưu trong URL ở dạng percent-code (luật chữ cấm vẫn thoả, file 0 byte
  ngoài ASCII). Danh mục Khám phá lấy từ `GET /api/v1/category` (**194** thể loại, **202** phần tử `exploreUrl`), còn
  màn chi tiết dùng `ruleBookInfo.relatedBooks` — trường này **phải** là mảng JSON tĩnh vì app GSON-parse nguyên văn
  văn bản rule, và URL module chỉ nhìn thấy binding `book` + `page`. Xem `legado/skill/experience.md` §36.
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

## Validation

```bash
python3 scripts/catalog.py build
python3 scripts/catalog.py validate
```

Validator chỉ kiểm hai lane nguồn. Trạng thái hiện tại: `OK: 0 errors, 0 warning(s)`. Hợp đồng đường dẫn nằm trong
`scripts/catalog.py`:

- `BOOKS_DIR=legado/books`, `RSS_DIR=legado/rss`, aggregate root là `sources.json`.
- Book phải có `bookSourceName`, `bookSourceUrl` và ít nhất một trong `ruleSearch|ruleToc|ruleContent`.
- Root `sources.json` phải là array **đúng số file** trong `legado/books/`.
- RSS phải có `sourceName`, `sourceUrl`, `ruleArticles`, `ruleDescription` rỗng; `ruleContent` rỗng **hoặc** `@js:`;
  `legado/rss/sources.json` là array đúng số nguồn.

## Git

- Không commit `node_modules/`, `.env`, `*.log`, `__pycache__/`, `.qoder/`.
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
