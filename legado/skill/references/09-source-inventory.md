# 09 — Kho nguồn Legado: **24** book source + **2** RSS source (đo thật 05-12-2026, audio + video 06-12, sắp xếp khi tìm kiếm + khám phá `twkan` 07-12, Việt hoá `alicesw-com` 08-12)

Kho nằm ở lane `legado/` của repo này (`legado/books/` + `legado/rss/`), được **dựng lại toàn bộ** ngày 05-12-2026
lấy từ bản gốc đã kiểm chứng trên điện thoại trong repo `hongtrantiende/novela-md3`, thư mục `.qoder/sources/`.
Bản trước đợt dọn là **10** book source (286 789 B) và **2** RSS source (3 file JSON, 11 299 B), đã xoá ở commit
`622936d`; khôi phục bằng `git checkout backup/pre-cleanup-20261205 -- legado/books legado/rss`.

Số đo của lane sau khi dựng lại (`os.walk`, không tính `README.md`):

| Đường dẫn | File | Byte |
|---|---:|---:|
| `legado/books/*.json` | **24** | **426 907** |
| `legado/rss/` (2 nguồn + `sources.json`) | **3** | **38 125** |
| `sources.json` (aggregate root, sinh bằng `catalog.py build`) | 1 | **436 300** |

Đo trong nội dung JSON: **1043** tab khám phá **tĩnh**, **792** chỗ `{{page}}` (toàn file; **769** nếu chỉ tính trong
`exploreUrl`), **254** khối `@js:`; **21/24** nguồn đặt
`exploreUrl` dạng mảng JSON (khuôn tab linh hoạt), `damconuong` và `wikicv` dùng khuôn chuỗi `Tên::URL`, còn
`alicesw-com` sinh tab bằng `@js:` nên **0** tab tĩnh — chạy thật ra **50** tab (đo 08-12).

| File | `bookSourceName` | Domain | tab | order | ghi chú quy trình |
|---|---|---|---:|---:|---|
| `ocua-vu.json` | Nhanhocuaduongvu | nhanhocuaduongvu.pages.dev | 20 | -10 | nhiều `@js:` nhất (**29**), nguồn chữ Hán→Việt có bộ từ điển tên |
| `sang-tac-viet.json` | Sangtacviet | sangtacviet.com | 66 | -1 | nội dung qua `java.evalWebView` (`references/04` lớp 7), `lastUpdateTime` = 0, sắp xếp lúc tìm kiếm qua **`#tag` trong từ khoá** (`experience.md` §28) |
| `sto9.json` | Sto9 | sto9.com | 20 | 0 | Cloudflare, 4 lỗi chỉ máy thật lộ (`references/08`) |
| `talebed.json` | Talebed | www.talebed.com | 37 | 0 | tab không phân trang (`experience.md` §15), 26 khối `@js:` |
| `topxx.json` | Topxx | topxx.vip | 28 | 0 | nhóm `Video 18+` |
| `truyenfull.json` | Truyenfull | truyenfull.live | 60 | 0 | bìa mờ → fan-out + memo (`experience.md` §11) |
| `webtruyenchu.json` | Webtruyenchu | webtruyenchu.com | 25 | 0 | Next.js, gọi API JSON sau SSR (`experience.md` §12) |
| `wikicv.json` | Wikicv | wikicv.org | 3 | 0 | khuôn chuỗi `Tên::URL`, **0** khối `@js:` — nguồn đơn giản nhất |
| `xtruyen.json` | Xtruyen | xtruyen.vn | 50 | 0 | `checkKeyWord` = "Thần Đạo Đan Tôn" |
| `twkan.json` | Twkan | twkan.com | **25** | 1 | khám phá mới dựng 07-12; sandbox bị Cloudflare `403` nên khảo sát 100% qua cầu nối máy thật (`experience.md` §29) |
| `docln.json` | Docln | **docln.sbs** | 61 | 3 | đổi domain vì bắt tay TLS chết (`docs/legado/books.md`), decode `xor_shuffle` |
| `manga18fx.json` | Manga18fx | manga18fx.com | 29 | 3 | đi qua `img01` + header `Host` để vòng qua chặn SNI |
| `damconuong.json` | Damconuong | damconuong.help | **207** | 10 | nhiều tab nhất, `exploreUrl` nối bằng `&&` |
| `alicesw.json` | Alicesw | www.alicesw.tw | 38 | 15 | API JSON `/api/v1/books?page={{page}}` |
| `alicesw-com.json` | Alicesw - Ái Lệ Thư Ốc | www.alicesw.com | **0 tĩnh / 50 động** | **1** | mirror bản đang cài trong app, đã Việt hoá + gỡ icon 08-12; `jsLib` + `loginUi` (25 mục, 5 khoá ô nhập) + `loginUrl` 14 333 ký tự; khám phá và đăng nhập khớp nhau qua **tên ô nhập** (`experience.md` §30) |
| `feixingwen.json` | Feixingwen | feixingwen.com | 15 | **96** | chuẩn nhất hiện nay: 3 lớp chống thu thập, 2 template, đo đủ 5/5 target |
| `macthu.json` | Macthu | macthu.fun | 40 | **97** | SSR thuần, hai bẫy cú pháp rule |
| `lcread.json` | Lcread | lcread.com | 39 | **98** | GBK + JSONP `?dowhat=query` |
| `nmkl.json` | Nmkl | nmkl.site | 10 | **99** | WordPress, cố ý không đặt `tocUrl` |
| `hentaiz.json` | Hentaiz | hentaiz.bot | 74 | — | còn nợ: sửa `@css:` lặp sau `||` |
| `hentaivietsub.json` | Hentaivietsub | hentaivietsub.com | 74 | — | còn nợ: sửa `@css:` lặp sau `||` |
| `metruyenaudio.json` | Metruyenaudio | metruyenaudio.online | 39 | **100** | **`bookSourceType: 1`** (audio) đầu tiên; Search qua `/api/search` (robots `Disallow: /api/`), còn lại đọc payload Next.js; `ruleContent.content` trả URL `/api/audio/<id>`; badge VIP tính theo `freeAt <= now` (site mở 1 chương/ngày), không theo `coinPrice` |
| `tutienhoi.json` | Tu Tiên Hội | tutienhoi.com | 39 | **101** | **`bookSourceType: 4`** (video) đầu tiên tự dựng; không có API (8 endpoint probe đều 404), đọc payload RSC trong HTML qua `data-tp-tip`; `ruleContent.content` trả khoá `native_hls_url` (TS nguyên chất), không trả `hls_url` (segment giả dạng PNG); thiếu User-Agent là `403` ở cả master lẫn segment |
| `hongguoduanju.json` | HongGuo Duanju | hongguoduanju.com | **44** | **102** | **`bookSourceType: 4`** (video) nguồn ngoài tiếng Việt đầu tiên; Search có API JSON thật `GET /api/search/result/?query=&page=` (10 kết quả, `totalPages` ~22) nhưng site tiếng Trung nên từ khoá Việt chỉ ra kết quả gay; Khám phá đọc SSR `>_ROUTER_DATA = {` (`recommendList` 24/the, `pagination.totalPages` 34) qua bộ đếm ngoặc `{}` biết chuỗi; Mục lục lấy `seriesDetail.vid_list` — **3-5 tap dau** server mo khoa an danh, tap khong khoa khong xuat hien o bat dau trang nao; Noi dung `POST /api/video/protected/play-info` → `legacy_play_info.main_url` (mp4 that), roi sang `POST /api/video/protected/fallback-play-info` → mp4 360x640 tron ven; URL het han ~50 phut; da cai vao app + do qua cau noi (Search 10, Explore 3 tab x 24, Toc 5, Content mp4 that); tran 5 tap la cua tai khoan (14/14 phim pay_type 0 van 5 tap) nen bat enabledCookieJar + loginUrl, rule java.* dung chung cookie jar voi app |

Hai `RssSource` (`legado/rss/`):

| File | `sourceName` | tab/sort | bytes | ghi chú |
|---|---|---:|---:|---|
| `manga18fx-rss.json` | Manga18fx (RSS) | **27** (`sortUrl`) | 10 875 | `ruleContent` **để trống** để mở WebView, nút "+ Thêm vào kệ" trong `preloadJs` |
| `sang-tac-viet-rss.json` | Sáng Tác Việt (RSS) | **33** (`sortUrl`) | 8 073 | endpoint HTML `/io/searchtp/searchBooks`, `p={{page}}` |

**Luật validate mới (đợt dựng lại 05-12):** `ruleDescription` bắt buộc rỗng, còn `ruleContent` được phép **rỗng có chủ
đích** — để trống thì app mở bài bằng WebView của chính nguồn RSS, nơi `preloadJs` gắn nút thêm vào kệ; nếu có nội
dung thì phải bắt đầu bằng `@js:`. Xem `scripts/catalog.py` `validate_rss()`.

**Quy ước đặt tên (đã chốt, đừng bàn lại):** `bookSourceName` = nhãn chính của domain, viết hoa chữ cái đầu, giữ phần
còn lại; thương hiệu thật (kể cả chữ Hán) nằm trong `bookSourceComment`, không nằm ở tên.

**Sắp xếp khi tìm kiếm (07-12, đã đính chính):** ba đường đều được đo trên máy thật cho cùng một nhu cầu "chọn
tổng lượt đọc lúc tìm". (1) `searchUrl` nhiều nhãn `Nhan::URL&&…`: app **chỉ chạy URL đầu tiên**, fork không có chỗ
chọn sub-source trong màn hình Tìm kiếm → chữ chết. (2) Biến nguồn (`variableComment` kiểu `radio`) tham chiếu bằng
`{{sortmode}}` trong `searchUrl`: `ReferenceError` ngay cả khi có giá trị mặc định. (3) **Còn sống:** biểu thức
`{{…}}` bên trong `searchUrl` đọc `key`, nên lựa chọn nằm ở **đuôi từ khoá** — `truong sinh#tuan` cắt `#tuan` khỏi
`findinname` và đổi thành `sort=viewweek`. `sang-tac-viet` dùng bảng tag `tong`(view, **mặc định khi không tag**),
`moi`(new), `capnhat`(update), `tuan`(viewweek), `ngay`(viewday), `thich`(like), `theo`(following), `dau`(bookmarked),
`khong`(không sort); tag lạ bị bỏ qua nên từ khoá có `#` không hỏng. Chứng minh bằng cách so **sách đầu tiên** app trả
với sách đầu tiên site trả cho từng sort. Chi tiết `experience.md` §27 (đính chính) và §28.

**Nguồn audio (06-12):** `metruyenaudio` chứng minh khuôn cho `bookSourceType: 1` — khác nguồn chữ ở đúng
một chỗ: `ruleContent.content` phải trả URL media tuyệt đối (fork `AudioPlay.kt:190-197` dùng chính giá trị đó
làm link phát), không trả văn bản. Chi tiết bẫy: `legado/skill/experience.md` §24.

**Nguồn video (06-12):** `tutienhoi` là nguồn `bookSourceType: 4` đầu tiên không có API chống lưng — ba nguồn
`Video 18+` (`topxx`, `hentaiz`, `hentaivietsub`) đều lấy dữ liệu từ JSON endpoint hoặc DOM thuần, còn ở đây mọi
field phải mổ từ payload RSC. Khuôn khác nguồn chữ ở hai chỗ: `ruleContent.content` trả URL playlist tuyệt đối cho
trình phát, và một mục `chapter` là một lần phát (`/xem-phim/…`) chứ không phải một đoạn văn bản. Bẫy nặng nhất là
segment giả dạng ảnh — xem `experience.md` §25 và `docs/legado/books.md`.


**Nguồn video nước ngoài (06-12):** `hongguoduanju` là nguồn `bookSourceType: 4` đầu tiên không phải site tiếng
Việt — nền tảng phim ngắn của Douyin, mở hoàn toàn: không Cloudflare, không đòi User-Agent thật, không chữ ký,
không cookie. Hai chỗ khác mọi nguồn trước đó: search là **API JSON thật trả về theo trang** (`page=`), còn
khám phá thì **không có API** nên phải bóc blob `>_ROUTER_DATA` khỏi SSR bằng bộ đếm ngoặc `{}` biết chuỗi; và
`ruleContent.content` phải **gọi tiếp một API POST khác** ngay lúc mở tap để lấy URL mp4 vừa hết hạn sau ~50 phút.
Ràng buộc thật của nguồn: mỗi phim chỉ mở **3-5 tập đầu** cho khách vãng lai, `accessible_episode_cnt` do server
quyết, tập khoá không lộ ở bất kỳ đâu nên mục lục không bịa tập rỗng — và vì 14/14 phim đo đều `pay_type: 0` nên
đây là **cửa tài khoản chứ không phải paywall**; nguồn bật `enabledCookieJar: true` + `loginUrl` (rule `java.*` dùng
chung cookie jar với app) để người dùng đăng nhập ngay trong app. Bẫy `legacy_play_info` so với
`play_info` (DASH + `kid`) — xem `experience.md` §26.

**Việt hoá `alicesw-com` (08-12):** yêu cầu là dịch **bản APK đang cài** (không phải `alicesw.json` trong repo, vốn
trỏ `.tw`). Ba bề mặt phải khớp nhau vì Legado so form đăng nhập với JS theo **tên ô nhập**: `loginUi[i].name` =
khoá `r["..."]` trong `loginUrl` — đo thật khớp **5/5** — và một phần của cặp đó (`ID truyện`) còn là khoá
`so["..."]` mà `ruleBookInfo.init` dùng để điền trước. Dịch một phía là gãy phía kia, app không báo lỗi. Script thay chuỗi bắt buộc mỗi literal cũ xuất hiện đúng số lần dự kiến (sai là dừng) nên không có
chuỗi bị bỏ sót im lặng; sau đó `node --check` toàn bộ `jsLib`, `loginUrl` và mọi khối `@js:`. Từ điển `ASW_vi` mới
nằm trong `jsLib`: dịch tên thể loại / tên bảng mà API trả về, giữ nguyên URL mang `category_id` / block id. Chip
`kind` trong thẻ truyện **cố ý không dịch** — chạm vào chip là app đem chính chuỗi đó đi tìm kiếm, mà site không nhận
từ khoá tiếng Việt. `bookSourceName` có dấu tiếng Việt thì cầu nối **giữ nguyên** (khác §29: chỉ chữ Hán bị thay
nhãn), nên repo ghi `Alicesw - Ái Lệ Thư Ốc` đúng như DB. Số đo sau khi cài: Tìm kiếm **20**, tab động **20**, chuỗi
Info → Toc → Content suốt; `node --check` **17/17** khối đạt. Hai lỗi sửa luôn: `kind` kiểm `publish_status` (API trả
`public` cho mọi sách, trạng thái thật nằm ở `status`) nên truyện nào cũng báo "đang tiếp diễn", và
`/api/v1/search/hot` **404** trên cả ba tuyến nên khối "Nhãn phổ biến" không bao giờ render. Chi tiết
`experience.md` §30.

**Khám phá `twkan` (07-12):** nguồn TWKan (ten goc chu Han, `twkan.com`) có sẵn trên máy từ trước nhưng `enabledExplore: false` và
`exploreUrl` rỗng, nên màn Khám phá không có gì. Sandbox gọi thẳng `twkan.com` thì **`403` vì Cloudflare ở cả năm
User-Agent**, do đó mọi khảo sát phải chạy trên máy thật qua cầu nối 1122/1123 — kỹ thuật đo là tạm biến
`ruleExplore.bookList` thành một khối `@js:` trả `ArrayList` một phần tử chứa **nguyên văn HTML** (`String(result)`),
còn từng field khác lấy một mẩu nhỏ bằng regex; log debug in ra đúng cấu trúc trang. Khuôn URL danh sách gộp lại
thành một khuôn duy nhất `/novels/<loai>_<the loai>_<trang thai>_<trang>.html`: `loai` gồm `newhot` (mới nóng),
`weekvisit` (lượt đọc tuần), `allvote` (đề cử), `ticket` (vé tháng); `the loai` 0 = mọi thể loại, 1..10 theo thứ tự
site liệt kê; `trang thai` 0 = đang tiếp diễn, 1 = hoàn thành; trang bắt đầu từ 1. Mỗi trang danh sách có **30** thẻ
`<li>` (khác trang tìm kiếm: **48**), mỗi thẻ `<img data-src>` bìa, `h3 a` dẫn tới `/book/<id>.html`,
`.labelbox label.0` tác giả, `label.1` trạng thái, `ol` giới thiệu, `.zxzj a` chương mới nhất. Mục lục là
`/ajax_novels/chapterlist/<id>.html`, lấy bằng `tocUrl` đổi `book` → chuỗi ajax trong `ruleBookInfo`. `ruleExplore`
CSS thuần, **0** khối `@js:`, **0** chữ Hán trong nhãn tab. Đã đo qua cầu nối: cả 5 tab xếp hạng và các tab thể loại
đại diện (1, 5, 10 ở cả hai trạng thái) đều ra đủ **30** sách; tab Khủng Bố Linh Dị (7) ra **5** sách — ít truyện
thật chứ không phải rule hỏng. Trang 2 khác trang 1 (sách đầu `128095` so với `128088`), chuỗi Info → Toc → Content
thông (truyện 9486 mục lục **1742** chương), và tìm kiếm bằng từ khoá gốc của site (hai chu Han, nhom truyen
`yu shou`) vẫn ra **20** kết quả sau khi ghi đè nguồn. Một hệ quả ngoài dự kiến của kênh cài: POST `/saveBookSource`
**không giữ** `bookSourceName` có chữ Hán — bản gốc trên máy tên `tai wan xiao shuo wang TWKan` (chu Han), đẩy file
chứa tên đó lên thì DB trả về nhãn suy từ domain (`Twkan`), trong khi `bookSourceGroup` chữ Hán và 25 nhãn tab có dấu
vẫn nguyên; repo vì vậy ghi tên ASCII theo đúng máy. Chi tiết `experience.md` §29.
