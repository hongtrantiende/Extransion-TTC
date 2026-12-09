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
`pageParam` (tên tham số trang, mặc định `page`) nằm cùng nhóm khám phá; `homepageModules` là khoá **cấp nguồn**,
không nằm trong `ruleExplore` dù ở cạnh `exploreUrl` trong danh sách.

## D. `ruleBookInfo`
`init`, `name`, `author`, `intro`, `kind`, `lastChapter`, `updateTime`, `coverUrl`, **`tocUrl`**, `wordCount`,
`canReName`, `downloadUrls`, `relatedBooks`, `checkKeyWord` (không dùng ở đây).
Khuôn an toàn: **khối CSS chung làm nhánh đầu**, `meta og:*` làm nhánh `||` sau cùng.

## E. `ruleToc`
`chapterList` (kiểu danh sách — xem 01 §B), `chapterName`, `chapterUrl` (**tuyệt đối**), `isVolume`, `nextTocUrl`,
`formatJs`, `preUpdateJs`, `isVip`, `isPay`, `updateTime`.

## F. `ruleContent`
`content`, `title`, `subContent`, `nextContentUrl`, `replaceRegex`, `webJs`, `sourceRegex`, `imageStyle`,
`imageDecode`, `payAction`, `callBackJs`, `themeAware`.
`themeAware` là **Boolean thật** (`data/entities/rule/ContentRule.kt:25`): bật thì ảnh trong chương và bản
Chapter Cache gắn theo chủ đề màu của trang đọc (`help/book/ChapterCacheTheme.kt:50`, `model/ImageProvider.kt:335`),
nên đổi chủ đề phải đọc lại chương. Từ lượt `.112` nó là **công tắc thật trong tab Nội dung** của màn sửa nguồn
và có mục `type: 'Boolean'` trong bảng field web. Lưu ý vẫn còn thật: vì là `Boolean` không hộp trong entity,
mỗi lần ghi DB app vẫn cất kèm `"themeAware": false` — đối chiếu file với DB vẫn phải trừ ba khoá app tự thêm.

## G. `ruleReview` — khối chết ở fork này
`reviewContent`, `reviewList`, `nextReviewUrl`, `postNewBookUrl`, `postNewReviewUrl`: getter trong
`data/entities/BookSource.kt:171-174` bị chú thích hoá và converter `:328` luôn trả `null`, nên **không có route
nào đọc** các trường này. Từ `.112` chúng bị bỏ khỏi cả màn sửa nguồn app lẫn bảng field web. Nguồn cũ còn giữ
các khoá này thì vô hại, nhưng **đừng viết thêm** và cũng đừng hứa tính năng bình luận theo đoạn cho người dùng.
