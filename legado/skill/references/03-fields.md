# 03 — Trường JSON của một nguồn và 6 khối rule

Tên trường là khoá thật, khớp `data/entities/BookSource.kt` + `data/entities/rule/*.kt`.

## A. Cấp nguồn (top-level)

| Trường | Ý nghĩa | Ràng buộc đã đo |
|---|---|---|
| `bookSourceUrl` | **khoá chính**, upsert theo field này | phải có scheme |
| `bookSourceName` | tên hiển thị | **lấy nhãn chính của domain, viết hoa chữ đầu**: `docln.sbs`→`Docln`, `macthu.fun`→`Macthu`, `feixingwen.com`→`Feixingwen`. KHÔNG lấy từ `<title>`/`og:site_name`, KHÔNG dịch, KHÔNG latin hoá, KHÔNG thêm "Truyện/Đọc" |
| `bookSourceComment` | ghi chú | đây là nơi **duy nhất** được để thương hiệu thật (kể cả chữ Hán) — nhưng dòng thêm mới vào repo vẫn **cấm CJK**, nên mô tả bằng tiếng Việt |
| `bookSourceGroup` | nhóm/tag | phân cách `,` hoặc `;` kể cả dạng ký tự rộng (`constant/AppPattern.kt:39` `splitGroupRegex`) |
| `bookSourceType` | 0 văn bản, 1 âm, 2 ảnh, 3 file, 4 video | thường 0 |
| `bookUrlPattern` | regex nhận diện trang chi tiết | dùng cho mở sách từ ngoài |
| `customOrder` | thứ tự hiển thị | Feixingwen 96, Macthu 97, Lcread 98, Nmkl 99 |
| `enabled` / `enabledExplore` | bật nguồn / bật tab khám phá | |
| `header` | JSON header | `User-Agent`, `Referer`, `Accept` |
| `jsLib` | thư viện JS nạp thêm | |
| `enabledCookieJar` | tự lưu cookie | |
| `concurrentRate` | giới hạn tốc độ, vd `0/1000` | |
| `loginUrl` / `loginUi` / `loginCheckJs` | đăng nhập | |
| `coverDecodeJs` | giải mã ảnh bìa | |
| `variableComment` | mô tả biến tuỳ chỉnh | |
| `searchUrl` + `ruleSearch` | tìm kiếm | |
| `exploreUrl` + `ruleExplore` | khám phá | |
| `lastUpdateTime` | mốc cập nhật (ms) | so sánh khi đối chiếu DB với file |

File nguồn còn có **22 khoá** top-level; DB máy lưu **24** khoá (app bơm thêm `customButton`, `eventListener`).

## B. `ruleSearch`
`bookList`, `name`, `bookUrl`, `author`, `kind`, `intro`, `coverUrl`, `wordCount`, `lastChapter`, `updateTime`,
`checkKeyWord` (**bắt buộc** — từ khoá dùng cho nút test; chọn từ khoá **ra nhiều thẻ nhất**, đo trên HTML thật:
Feixingwen chọn `alpha` = **18** thẻ, trong khi tên tác giả `dodo77` chỉ **2** thẻ).

## C. `ruleExplore`
Giống Search nhưng **không có** `checkKeyWord`; chúng ta dùng 7 khoá chuẩn
(`bookList`, `name`, `bookUrl`, `coverUrl`, `kind`, `author`, `intro`) — tổng **15** phần tử `exploreUrl`.

## D. `ruleBookInfo`
`init`, `name`, `author`, `intro`, `kind`, `lastChapter`, `updateTime`, `coverUrl`, **`tocUrl`**, `wordCount`,
`canReName`, `downloadUrls`, `relatedBooks`, `checkKeyWord` (không dùng ở đây).
Khuôn an toàn: **khối CSS chung làm nhánh đầu**, `meta og:*` làm nhánh `||` sau cùng.

## E. `ruleToc`
`chapterList` (kiểu danh sách — xem 01 §B), `chapterName`, `chapterUrl` (**tuyệt đối**), `isVolume`, `nextTocUrl`,
`formatJs`, `preUpdateJs`, `isVip`, `isPay`, `updateTime`.

## F. `ruleContent`
`content`, `title`, `subContent`, `nextContentUrl`, `replaceRegex`, `webJs`, `sourceRegex`, `imageStyle`,
`imageDecode`, `payAction`, `callBackJs`.
**DB bơm thêm `themeAware: false`** khi lưu — đừng coi đó là khác biệt.

## G. `ruleReview`
`reviewContent`, `reviewList`, `nextReviewUrl`, `postNewBookUrl`, `postNewReviewUrl` — chưa dùng cho nguồn nào,
giữ nguyên khi đẩy DB.
