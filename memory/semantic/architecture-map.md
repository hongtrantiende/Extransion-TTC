# Repository Architecture Map

Bản đồ nhanh. Nguồn chuẩn đầy đủ: `docs/project/architecture.md`.

## Cấu trúc hiện tại (08-12-2026, lane extension đã gỡ hẳn, chỉ còn nguồn Legado)

```text
Extransion-TTC/                        96 file / 56 065 066 B
├── sources.json                       array 25 book source — sinh bằng catalog.py build (490 691 B)
├── legado/                            LANE 1: 58 file / 849 443 B
│   ├── skill/                         MỘT folder skill Legado: 27 file / 308 739 B
│   ├── books/                         25 nguồn sách + README: 26 file / 496 927 B
│   └── rss/                           2 nguồn RSS + sources.json + README: 4 file / 40 282 B
├── docs/                              6 file / 96 034 B
├── scripts/                           5 file / 19 766 B (catalog.py + stv_*)
├── .agents/                           2 file / 9 753 B (AGENTS.md, behavior-rules.md)
├── memory/                            4 file / 125 643 B — log lịch sử
└── dict.zip + Name.txt, PhienAm.txt, Pronouns.txt, VietPhrase.txt, novela-ner-model-d10.zip
                                       dữ liệu NLP của app, giữ nguyên ở root
```

Cập nhật 09-12-2026 (không viết đè lên cây trên vì glyph khung U+2500–U+257F bị cấm trong dòng thêm của commit):
`legado/skill` = **27 file / 400 736 B** (`experience.md` tới §35, mục kế tiếp §36); lane mới `legado/fixtures` =
**4 file / 7 830 B**; cả lane `legado` = **65 file / 1 021 288 B**; cả repo = **93 file / 55 894 017 B**.

Cập nhật 10-12-2026: `docs/phim` = **2 file / 63 979 B** (chống cào nguồn phim + bảng vá hiện trạng web phim),
`docs/` = **8 file / 181 774 B**; `legado/` giữ nguyên; cả repo = **93 file / 55 894 017 B**. Cây trên không viết đè
vì glyph khung bị cấm trong dòng thêm.

Cập nhật 11-12-2026: dựng mới `legado/books/truyendich.json` (**12 188 B**) - nguồn thứ **27**, khám phá chạy
API JSON `/api/lists` + `/api/categories` (26 tab có `{{page}}`), đã đo đủ năm mốc trên máy thật;
`experience.md` thêm **§35**. `legado/books` = **27** JSON / **498 906 B**, `sources.json` = **27** phần tử,
`legado/` = **65 file**, repo = **93 file**. Cây trên không viết đè vì glyph khung.

Cập nhật 12-12-2026 (bổ sung): `legado/books/novel-sound.json` (**45 398 B**, **19** khoá, **7** khối `@js:`,
`exploreUrl` **32 060 B**) - nguồn thứ **28**, và là nguồn duy nhất không có domain: nó gọi HTTP API vòng trong máy
`127.0.0.1:18921` của app đọc truyện `ch6vip/novel-sound`, nên điều kiện sống là app kia phải ở tiền canh và mọi phép
đo phải qua cầu nối. Khám phá **202** phần tử = **197** tab + **5** hàng nhóm, lấy từ đúng **194** thể loại của
`GET /api/v1/category` (**83 708 B**), đo máy **194/194** tab trả **10** sách; tab lưu dạng percent-code vì luật repo
cấm chữ Hán trong dòng thêm mới. Màn Chi tiết thêm `ruleBookInfo.relatedBooks` (**3** module tĩnh, **718 ký tự**) —
cầu nối từ chối chuỗi động bằng `Expected BEGIN_ARRAY but was STRING`, chỉ mảng JSON tĩnh chạy được; binding dùng
được trong URL module là `book` và `page`, còn `result` = null và `baseUrl` = `bookSourceUrl`. Đã đo đủ năm mốc 11-12
và hai chuỗi Khám phá + Chi tiết 12-12 trên máy thật. `experience.md` §36. Cây trên không viết đè vì glyph khung bị
cấm trong dòng thêm.

Cập nhật 13-12-2026: `legado/books/banshanren.json` (**13 568 B**, **23** khoá, **3** khối `<js>`, **0** byte ngoài
ASCII) - nguồn **đã cài sẵn trong app** (`https://www.banshanren.org`) được gương về repo qua `GET /getBookSource?url=`
(**6 774 B**) rồi sửa tối thiểu: `bookSourceName` -> `Banshanren`, `bookSourceGroup` -> `Tiếng Trung; banshanren`,
`exploreUrl` **16** tab -> **46** phần tử (**41** tab + **5** hàng nhãn, **6 633** ký tự), **5** khối rule giữ
nguyên. Toàn bộ tham số lọc đo từ HTML: `/list/` **24** thẻ/trang + **30** `genre` + **4** `order` hợp lệ
(**13** giá trị đoán thêm rơi về `update`), `/rank/` **60** sách/bảng và **bỏ qua `page`** nên để URL tĩnh. Đã đo đủ
năm mốc trên máy 13-12 (Search **20**, Toc **122** / **2 048**, Content nối `_2.html`, Explore **24** / **60**);
DB máy **10** nguồn / **270 882 B**. `experience.md` §37.

Cập nhật 14-12-2026: dựng mới nguồn video thứ ba `legado/books/languoduanju.json` (**18 858 B** sau lượt sửa bìa,
`bookSourceType` **4**, `customOrder` **105**, **23** khoá, **8** khối `<js>`, `exploreUrl` **3 652** ký tự = **33** phần tử) cho
`https://sysu.hawtpmjpx.cc`; lane `legado/books` lên **30** nguồn. Hai điều mới của repo từ lượt này: `exploreUrl`
chạy được **JS nội tuyến** (đo qua cầu nối, tab `/duanju/{{page==1?'':page+'/'}}` fetch ra `/duanju/` và trả **17**
sách) nên site có `/x/2/` mà `/x/1/` **404** vẫn phân trang được; và `?page=` có thể bị site bỏ qua hoàn toàn
(**2/2** phép thử trả cùng tập id). Video đọc từ khối `<script id="videoInitialData" type="application/json">`,
`videoSrc` trùng `epPlaySrcs[tập đang xem]`, mục lục sinh từ `data-total`. Đã đo đủ năm mốc trên máy 14-12.
`experience.md` §38.

Cập nhật 14-12-2026 (lượt sau): dựng mới `legado/books/baiduo.json` (**7 998 B**, **25** khoá, **6** khối JS, **0**
chữ Hán trong **604** byte ngoài ASCII) cho `https://m.baiduo.net`; lane `legado/books` lên **31** nguồn,
`sources.json` lên **31** phần tử. Hai điều mới của repo từ lượt này: `bookList` có thể là **bộ chọn gộp dấu phẩy**
khi một site dùng hai họ markup cho hai loại danh sách (`li.rbm-booklist__item` cho thể loại, `li.rbm-lines__item`
cho bảng xếp hạng), và `ruleContent.content` bắt đầu bằng `@webJs:` **chạy thật** trong WebView của app (**1,56-2,82
s**, không chạm trần 10 s) nhưng không tự qua được thử thách Cloudflare `managed`. Cloudflare ở đây khoá **theo
đường dẫn**: mọi `/story-<id>-<n>.html` trả 403 trong khi trang chủ, thể loại, bảng xếp hạng, mục lục, tìm kiếm và
ảnh bìa vẫn `200`, nên nguồn ship ba tầng đã đo (Explore **50** / **31** / **100**, Search **6**, Toc **119** /
**279**, bìa **9/9**) cùng `loginUrl` + `loginUi` **2** nút. `experience.md` §40.

## Luồng

- Book: `legado/books/<slug>.json` → `python3 scripts/catalog.py build` → `sources.json` ở root (array đúng số file).
- RSS: `legado/rss/<slug>.json` (object, không phải array) → `legado/rss/sources.json` (array 2 phần tử).
- Import hàng loạt: `sources.json` / `legado/rss/sources.json` là file nhập khẩu, deep link hoặc POST `/saveBookSources`.
- Không còn catalog extension nào ở root; app chỉ nạp hai loại file aggregate nói trên.

## Đã xoá / đã đổi tên / đã dựng lại

- `ext-novela/`, script CLI đóng gói extension cũ, `sources/` mock, `scratch/` (trước đó).
- 05-12: 194 zip + 194 icon + 93 file nguồn ext + folder `skill-tao-nguon-legado/` + 10 book + 3 RSS JSON +
  `plugin.json` + `sources.json` + `yckceo_sources.json` + `index.html` = **502 file / 17 427 611 B**
  (backup `backup/pre-cleanup-20261205`).
- 05-12: `extensions/` đổi tên thành thư mục lane extension; `.agents/skills/{legado-source-kit,creation,devtools}`
  → `legado/skill/`.
- 05-12: dựng lại `legado/books` (19 JSON / 284 812 B) và `legado/rss` (2 JSON / 18 948 B) từ
  `hongtrantiende/novela-md3` @ `eac542e88`.
- 08-12: `sang-tac-viet.json` trở thành gương của hàng DB trên máy (base IP, form đăng nhập, chip trạng thái, cache
  từ điển), rồi tách ra `sang-tac-viet-cn.json` cho chữ Hán — lane sách lên **25** JSON. Mọi số ở khối 'Cấu trúc hiện
  tại' phía trên lấy theo lần đo cuối ngày 08-12.
- 08-12 lượt sau: chốt lại `hongguoduanju` (file **29 864 B**) — nhánh giai URL đổi thành `fallback-play-info` trước,
  `/video/public/` xuống cuối vì đo ra **10.0 giây** xem thử; registry vBook (`vbook-dfa74854.json`) bị loại làm nguồn
  vì 30 file `src/*.js` mã hoá AES-256-CBC với key = SHA256(mã PIN 9 số trong secret riêng). Không file nào mới, vẫn
  **25** JSON / **84** file cả repo.
- 05-12 lượt cuối: gỡ **cả** lane extension — thư mục kit + studio **393 file / 3 770 924 B**, tài liệu của nó
  **7 file / 27 974 B**, catalog root **208 B**, trang hướng dẫn đăng chợ **7 676 B**; bản trước khi xoá nằm ở tag
  `backup/pre-...-20261205` (commit `9051fcd`).

## Cảnh báo

- `sources.json` root là array book source, `legado/rss/sources.json` là array RSS source; từng file nguồn RSS phải là
  **object**.
- `ruleContent` RSS được phép **rỗng** (mở WebView) hoặc `@js:`; không nhận CSS/JSON thuần.
- `legado/books/skipped/` không được build vào aggregate.
- `catalog.py` không sinh `legado/rss/sources.json`; thêm hoặc gỡ RSS phải sửa tay file aggregate.
- Đổi tên lane `legado/` làm hỏng mọi deep link đã công bố; nếu buộc đổi thì sửa cả `scripts/catalog.py` và docs.

Cập nhật 15-12-2026: bỏ khối từ điển `namesys.php` khỏi `ruleContent` của `sang-tac-viet.json` vì chương 325 ra
"Kagami" thay vì tên gốc (chi tiết `experience.md` §41). `sang-tac-viet.json` **38 024 → 34 997 B**,
`sang-tac-viet` `ruleContent` **11 997 → 9 058** ký tự; `sources.json` **593 287 → 590 260 B**; `legado/books/*.json`
**584 728 → 581 701 B**; `legado/` **1 115 870 → 1 112 843 B**; cả repo **56 065 066 → 56 059 012 B**. Cây trên
không viết đè vì glyph khung bị cấm trong dòng thêm.
