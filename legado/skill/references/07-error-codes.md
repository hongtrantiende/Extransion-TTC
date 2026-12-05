# 07 — Bảng mã lỗi: mỗi lỗi gắn với TRƯỜNG rule và BIÊN pháp sửa

Lấy cảm hứng từ `Narylr350/book-source-creator-skill` (`validator-integration.md` 22 124 B, mỗi lỗi có
`errorCode` + `failedField` + fix boundary). Quy ước của ta: khi báo cáo (log, `bookSourceComment`, docs)
**phải nêu mã + trường + số đo**, không viết "rule sai".

## Nhóm A — Không phải lỗi rule (đừng sửa rule khi gặp nhóm này)

| Mã | Dấu hiệu đo được | Kết luận & xử lý |
|---|---|---|
| `HTTP_BLOCKED` | 403/503/CF challenge từ sandbox | thử UA thật + cookie; nếu vẫn chặn → đo qua máy (§14) |
| `TLS_HANDSHAKE_FAIL` | điện thoại không bắt tay TLS với domain | **đổi domain**, không đổi rule (ca `docln.net` → `docln.sbs`) |
| `CAPTCHA_DETECTED` | trang kết quả là captcha | app cũng gặp vậy, không phải lỗi rule |
| `DEAD_CARD` | `/book/<id>/` và `/catalog/` đều **404** | thẻ chết của site (đo `108335933136965`); ghi chú, **không** thêm fallback |
| `BRIDGE_UNREACHABLE` | 401 / 530 / WS đóng ngay | xem 06 §C |
| `EMPTY_TAB_BY_DESIGN` | tab trả 0 khi thiếu cookie hoặc tab không phân trang | bỏ tab khỏi `exploreUrl` (§15) |

## Nhóm B — Search / Explore

| Mã | Trường | Dấu hiệu | Sửa |
|---|---|---|---|
| `SEARCH_EMPTY` | `searchUrl` | 0 kết quả | kiểm `{{key}}`, bảng mã, path |
| `SEARCH_SELECTOR_EMPTY` | `ruleSearch.bookList` | selector khớp 0 node | đếm lại bằng bs4 trên HTML thật |
| `BOOK_URL_EMPTY` | `ruleSearch.bookUrl` | có thẻ nhưng không ra link | kiểm selector `a[href^=...]` |
| `BOOK_URL_MALFORMED` | `ruleSearch.bookUrl` | link không phải URL chi tiết | siết `^/book/` hoặc nối host trong `@js:` |
| `EXPLORE_TAB_MERGED` | `exploreUrl` | nhiều tab thành 1 tab | dùng mảng JSON, không dùng chuỗi `&&` |

## Nhóm C — Info

| Mã | Trường | Dấu hiệu | Sửa |
|---|---|---|---|
| `DETAIL_SELECTOR_EMPTY` | `ruleBookInfo.*` | rỗng tên/tác giả | đo ≥ **8** trang; nếu site có nhiều template → khối CSS chung làm nhánh đầu |
| `META_NOT_STABLE` | `ruleBookInfo` | chỉ **3/8** trang có `og:novel:*` | **cờ đỏ**: đừng ăn từ meta; để meta sau `||` |
| `DETAIL_TOC_URL_EMPTY` | `ruleBookInfo.tocUrl` | mở được sách nhưng không có mục lục | selector `a[href$="/catalog/"]@href`, hoặc suy URL trong `@js:` |
| `COVER_PLACEHOLDER` | `ruleBookInfo.coverUrl` | mọi sách cùng một ảnh | chặn URL đệm bằng cặp `##` (đo 1 291 B vs 42 809 B) |
| `JUNK_IN_LASTCHAPTER` | `ruleBookInfo.lastChapter` | lẫn nhãn nút | thêm nhánh `^(?:rac)` vào **cùng một cặp** `##` |

## Nhóm D — Toc

| Mã | Trường | Dấu hiệu | Sửa |
|---|---|---|---|
| `TOC_SELECTOR_EMPTY` | `ruleToc.chapterList` | không khớp gì | đổi marker; nhớ prefix engine chỉ cắt 1 lần |
| `TOC_EMPTY` | `ruleToc.chapterList` | khớp container nhưng **0** chương | khác với `DEAD_CARD`: thử truyện khác trước khi kết luận |
| `TOC_JS_WRONG_TYPE` | `ruleToc.chapterList` | **0 mục lục, không exception** | `@js:` phải trả `Packages.java.util.ArrayList` |
| `TOC_ORDER_SHUFFLED` | `ruleToc.chapterName` | chương lộn xộn | đọc attribute số thứ tự, sort trong `@js:` |
| `CHAPTER_URL_EMPTY` | `ruleToc.chapterUrl` | tên có, mở chương trắng | |
| `CHAPTER_URL_RELATIVE` | `ruleToc.chapterUrl` | URL không có host | **phải tuyệt đối** (`BookChapterList.kt:238` không bật `isUrl`) |
| `CHAPTER_URL_MISSING_WEBVIEW` | `ruleToc` | site CSR, HTML trần không có link | bật `webView` / đổi nguồn |

## Nhóm E — Content

| Mã | Trường | Dấu hiệu | Sửa |
|---|---|---|---|
| `CONTENT_SELECTOR_EMPTY` | `ruleContent.content` | HTML khop nhung than rong | kiểm marker đoạn |
| `CONTENT_ENCRYPTED` | `ruleContent.content` | vài trăm ký tự + mồi "Loading" | giải AES/DES trong `@js:` (04 §Lớp 2) |
| `CONTENT_WATERMARK_DIRTY` | `ruleContent` | còn ký tự vô hình / entity | hàm `cl()` ở **mọi** nhánh return (04 §Lớp 3) |
| `CONTENT_SPLIT_PAGE` | `ruleContent.nextContentUrl` | chương bị cắt | thêm `nextContentUrl` |
| `CONTENT_JS_TIMEOUT` | `ruleContent.webJs` | treo ~10 s | bỏ WebJs, giải bằng `Packages.*` |

## F. Cách ghi vào log/comment cho dễ truy

`"<MA> | <truong> | <so do>"` — ví dụ thật: `DEAD_CARD | ruleToc.chapterList | 108335933136965 -> /book/ và /catalog/ deu 404`,
`CONTENT_WATERMARK_DIRTY | ruleContent.content | 192 luu entity trong blob 3 850 ky tu`.
