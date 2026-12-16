# Extransion-TTC

Xưởng làm **nguồn đọc** cho app Legado và fork Novela, tổ chức thành hai lane: nguồn sách và nguồn RSS.

Hiện trạng 13-12-2026: `legado/books` có **29** book source (**557 868 B**), `legado/rss` có **2** RSS source
(**18 948 B**); `sources.json` ở root là aggregate **29** phần tử (**565 560 B**). Ngày **09-12-2026** `legado/skill`
được đồng bộ một chiều từ repo `hongtrantiende/novela-md3` @ `219b8a74e` và thêm lane phụ `legado/fixtures` (**4**
file đo thật trên điện thoại qua cầu nối, **7 830 B**). Ngày **11-12** thêm nguồn web `truyendich`, ngày **12-12**
thêm nguồn vòng trong máy `novel-sound` (`127.0.0.1:18921` của app `ch6vip/novel-sound`) kèm **197** tab Khám phá
dựng từ **194** thể loại thật của app và khối **Sách liên quan** ở màn chi tiết. Ngày **13-12** gương nguồn
`banshanren` đang cài sẵn trong app (`https://www.banshanren.org`, kéo từ `GET /getBookSource?url=`, **6 774 B**)
thành `legado/books/banshanren.json` (**13 568 B**): đổi tên nguồn và nhóm sang chữ Latin, mở Khám phá từ **16**
tab lên **46** phần tử (**41** tab + **5** hàng nhãn) theo đúng từ khoá lọc đo từ HTML của site, giữ nguyên cả
**5** khối rule, chuyển **4** chữ Hán của `nextContentUrl` sang escape Unicode viết trong chính regex JS ngày 14-12
để `sources.json` không nhận thêm ký tự cấm. `experience.md` §37. Ngày **14-12** dựng mới `legado/books/languoduanju.json` (**18 858 B** sau lượt sửa bìa vì CDN trả ảnh mã hoá AES-128-CBC — `coverUrl` giờ tự tải byte thô bằng okhttp3 và trả `data:` URI, xem `experience.md` §39),
`bookSourceType` **4**) cho `https://sysu.hawtpmjpx.cc`: **28** tab Khám phá + **5** hàng nhóm, danh sách SSR
`div.llb-cell` đúng **17** thẻ/trang, phân trang theo đường dẫn viết `{{page==1?'':page+'/'}}` vì `/x/1/` trả **404**
và `?page=` bị bỏ qua; đã đo đủ năm mốc trên máy. `experience.md` §38.
Cũng ngày **14-12** dựng mới `legado/books/baiduo.json` (**7 998 B**, **25** khoá, **6** khối JS) cho
`https://m.baiduo.net`: **8** tab Khám phá + **2** hàng nhóm dùng **hai họ markup** khác nhau, phân trang theo đường
dẫn `{{page>1?'-p'+page:''}}`, đo máy Explore **50** / **31** / **100** sách, Search **6** sách, mục lục **119**
chương / 2 trang và **279** / 3 trang, bìa theo id **9/9** `200 image/jpeg`. Trang chương bị Cloudflare khoá **theo
đường dẫn** (`/story-N-M.html` → 403 `cType: managed`, **15** kiểu URL thay thế đều 404), nên tầng Nội dung trả câu
báo tiếng Việt và nguồn ship kèm `loginUrl` + `loginUi` **2** nút. `experience.md` §40. Lane hiện có **31** nguồn.

## Cấu trúc

```text
legado/
  skill/                     MỘT thư mục skill Legado (27 file / 450 330 B): hub, experience.md,
                             references/01-11, templates/, creation/, devtools/
  books/                     31 book source <slug>.json       (581 701 B) + README
  rss/                       2 RSS source <slug>.json         (18 948 B) + sources.json (mảng 2)
  fixtures/                  4 file ket qua do cau noi tren may (7 830 B)
docs/                        kien thuc du an: legado/, project/, phim/  (8 file / 194 235 B)
memory/                      log lich su agent (4 file / 171 844 B, khong phai nguon chuan)
scripts/catalog.py           build + validate catalog
scripts/                     5 file / 19 766 B (catalog.py + 4 script stv_*.mjs)
web/                         3 file / 49 377 B — trang xem kho nguồn, doc raw theo nhanh, khong luu ban sao du lieu
.github/workflows/web.yml    615 B — dang thu muc web/ len GitHub Pages khi push main
.agents/                       2 file / 11 538 B  — tổng cả repo: 100 file / 56 183 398 B
sources.json                 aggregate book source ở root — 31 phần tử / 590 260 B, sinh bằng `catalog.py build`
dict.zip, Name.txt, PhienAm.txt, Pronouns.txt, VietPhrase.txt, novela-ner-model-d10.zip
                             du lieu ngon ngu nguyen trong app, giu nguyen o root
```

## Muốn làm gì → mở file nào

| Việc | Mở |
|---|---|
| Làm một nguồn Legado mới từ đầu | `legado/skill/SKILL.md` |
| Tra kho nguồn đang có (31 nguồn, 1314 tab tĩnh, 916 chỗ `{{page}}` trong `exploreUrl`, bẫy từng nguồn) | `legado/skill/references/09-source-inventory.md` |
| Tra cú pháp rule (`css`/`xpath`/`json`/`@js:`/`\|\|`/`&&`) | `legado/skill/creation/SKILL.md` |
| Test nguồn trên máy thật qua dịch vụ web | `legado/skill/devtools/SKILL.md` |
| Bài học các lượt trước (§1–§40) | `legado/skill/experience.md` |
| Hiểu/sửa book source đang có | `docs/legado/books.md` |
| Hiểu/sửa RSS source | `docs/legado/rss.md` |
| Xem kho nguồn bằng web (thẻ từng nguồn, tìm, lọc nhóm, copy JSON) | `web/index.html` — mở tại `https://hongtrantiende.github.io/novela-sources/` |
| Web khó: 403/challenge, TLS chết, captcha, chương VIP | `legado/skill/references/11-hard-sites.md` |
| Chống cào nguồn phim trên web: 10 lớp từ TLS tới chắn bot | `docs/phim/chong-cao-nguon-phim.md` |
| Bảng vá hiện trạng web phim: 16 lỗi, cách vá, kết quả | `docs/phim/bang-va-hien-trang.md` |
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
   Kết quả mong đợi hiện tại: `OK: 0 errors, 0 warning(s)` với `books: 26 active`, `rss: 2 active`.
4. Test thật bằng `legado/skill/devtools/scripts/bridge_debug.py` (đủ 5 key `URL` / `Nhãn::URL` / `++URL` / `--URL` /
   từ khoá) rồi mới publish.

### Nguồn hợp lệ để tham chiếu khi làm nguồn mới

1. Lấy một file trong `legado/books/` làm khuôn, sửa `bookSourceName`, `bookSourceUrl`, `bookSourceGroup` rồi viết lại
   rule theo số đo HTML thật của site.
2. Với tab khám phá và phân trang, xem `legado/skill/references/05-explore-search.md`; với site chặn, xem
   `legado/skill/references/04-anti-scraping.md` và `11-hard-sites.md`.
3. RSS cùng khuôn với book source nhưng tách riêng ở `legado/rss/`; muốn bổ sung phải tự thêm phần tử vào
   `legado/rss/sources.json`.

Base raw khi dựng lại catalog:

```text
https://raw.githubusercontent.com/hongtrantiende/novela-sources/main
```

## Web xem kho nguồn (`web/`)

Trang tĩnh **3 file** (`index.html`, `styles.css`, `app.js`) liệt kê toàn bộ nguồn trong repo thành thẻ: tên, host,
nhóm, loại (văn bản / âm thanh / ảnh / video), số tab Khám phá, số chỗ `{{page}}`, số khối `@js:`, kích thước,
`respondTime`, ghi chú của nguồn; bấm **Chi tiết** để xem từng khối rule và copy hoặc tải JSON của riêng nguồn đó,
tick nhiều thẻ để xuất gộp.

Web **không** chứa bản sao dữ liệu. Mỗi lần mở, bấm Làm mới, hoặc tới chu kỳ tự đổi mới 2 phút, nó fetch
`sources.json` và `legado/rss/sources.json` từ `raw.githubusercontent.com` theo nhánh đang chọn trong ô **Nhánh**
(mặc định `main`). Vì vậy: sửa nguồn trong `legado/books/` -> `python3 scripts/catalog.py build` -> push lên nhánh nào
là trang thấy nhánh đó, không phải dựng lại web. Nhánh sai hoặc mất mạng thì trang báo lỗi ngay trên banner, không
hiển thị số cũ.

```bash
# xem cục bộ (dữ liệu vẫn tải từ GitHub)
python3 -m http.server 8000   # mo http://127.0.0.1:8000/web/
```

Chia sẻ được cả bộ lọc qua URL: `?q=video`, `?kind=book` hoặc `rss`, `?sort=name|tabs|size|type|group`,
`?branch=<ten nhanh>` — trang điền sẵn vào ô tìm, danh sách loại, kiểu sắp xếp và ô Nhánh.

`.github/workflows/web.yml` đăng đúng thư mục `web/` lên GitHub Pages bằng `actions/deploy-pages`, chạy khi push
`main` có thay đổi trong `web/`. Pages phải bật một lần bằng tay (**Settings → Pages → Source = GitHub Actions**)
vì app bot không có quyền bật hộ; đã bật 16-12 và trang nằm ở `https://hongtrantiende.github.io/novela-sources/`.

## Ghi chú

- `dict.zip` (**11 103 284 B**) cùng `VietPhrase.txt`, `Name.txt`, `PhienAm.txt`, `Pronouns.txt`,
  `novela-ner-model-d10.zip` là dữ liệu app tải về — **không** di chuyển khỏi root, **không** xoá.
- Repo chỉ còn hai lane dữ liệu là book source và RSS source; không có catalog extension nào ở root, nên
  `sources.json` là entry point duy nhất mà app đọc khi cài cả cụm nguồn.
