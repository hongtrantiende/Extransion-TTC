# 05 — Khám phá, tìm kiếm, phân trang

## A. `exploreUrl`: dùng mảng JSON, đừng dùng chuỗi

Fork này **chuẩn hoá `&&` và xuống dòng thành khoảng trắng** ⇒ chuỗi `Tên::URL&&Tên2::URL2` rất dễ **dính thành một tab**.
Khuôn an toàn (Feixingwen: **15** phần tử = 3 tiêu đề nhóm + 12 tab):

```json
[
  {"title":"Xep hang","url":"","style":{"layout_wrapBefore":true,"layout_flexBasisPercent":1}},
  {"title":"Moi nhat","url":"https://site/rank/0/{{page}}.html"},
  {"title":"Hoan thanh","url":"https://site/category/finish/12/{{page}}.html"}
]
```

- **Thanh ngang phân nhóm** = mục tiêu đề có `style.layout_wrapBefore = true` + `layout_flexBasisPercent = 1`.
  **KHÔNG** dùng `type:"text"` — kiểu đó render thành ô nhập.
- Mục tiêu đề có `url` rỗng: không phải tab, chỉ để ngắt hàng.
- Kiểm tra số đo: mỗi tab phải ra **đúng số thẻ như HTML** (Feixingwen **16** thẻ/tab = 3 `div.book_list_img li`
  + 13 `div.CGsectionTwo-right-content-unit`; 12/12 tab = **192** thẻ, ~6 s).
- **Site (hoặc app) không có route thể loại / bảng xếp hạng** thì tab vẫn dựng được: cho mỗi tab **gọi lại chính
  đường tìm kiếm** với một từ khoá cố định, `ruleExplore` chép nguyên `ruleSearch`. Đo `novel-sound` 12-12:
  **24** tab từ khoá × ~16 KB = mỗi tab **10** sách, phân trang thật; route thật của app
  (`recommend/homepage`) bị loại vì **296 179-702 352 ký tự**/trang, sách lồng ba tầng và không có cursor.
  Tab kiểu này **phải** có cả hai: số sách mỗi tab và phép so sánh trang 1 với trang 2.

## B. Phân trang

- Trang search/explore: `{{page}}` trong URL; trang mục lục: `ruleToc.nextTocUrl`.
- URL API dùng offset thì viết thẳng biểu thức trong ngoặc kép nhọn: `?offset={{ (page - 1) * 10 }}`. Bộ phân
  tích URL chạy cho **cả `searchUrl` lẫn `exploreUrl`** — chứng minh trên máy 12-12 (`novel-sound`): debug một tab
  explore, log in ra `...&offset=0`, tức biểu thức được tính chứ không bị gửi nguyên văn.
- `nextTocUrl` nên **tự giới hạn**: chỉ sinh từ trang 1 (đo: trên trang 1 ra `/catalog/2.html`, trên trang 2 trả `""`)
  để app không tải lặp vô hạn.
- Site có tổng số trang in trong HTML thì parse con số đó rồi sinh danh sách URL, nối bằng `\n` (một chuỗi).
- Tab **không phân trang** (danh sách ngắn): đừng nhét `{{page}}` — sẽ request trang 2 trống và app báo nguồn chết (§15).
- **Phải đo `?page=2` trên chính trang HTML trước khi viết tab.** Site Next.js render SSR nhưng bộ lọc
  `?page` có thể nằm ở tầng client: gửi trang 2 vẫn trả **cùng tập** `bookUrl` với trang 1 (`truyendich.me`
  11-12, cả `/danh-sach/*` lẫn `/the-loai/*`). Harness offline không bắt được ca này vì fixture chỉ có trang 1.
  Cách tìm đường thật: grep chunk JS của trang (`app/the-loai/[slug]/page-*.js`) lấy `baseURL`/`fetch` →
  `/api/lists/...?page=&size=`, `/api/categories/<slug>?page=&size=`. Tab trỏ vào API, rule explore đổi sang JSON.

## C. `searchUrl` và `checkKeyWord`

- `checkKeyWord` là từ khoá app dùng khi bấm nút test / kiểm tra nguồn. **Đo** từ khoá ra nhiều thẻ nhất trên HTML thật
  rồi mới chọn: Feixingwen `alpha` = **18** thẻ, tên tác giả `dodo77` = **2** thẻ (site đẩy sách tác giả sang khối khác).
- Từ khoá tiếng Việt / không ASCII: cân nhắc `{{key}}` tự encode; nếu site dùng bảng mã riêng thì encode tay trong
  `@js:` hoặc đặt `charset`.
- **Từ khoá bắt buộc là chữ Hán** (api chỉ nhận tiếng Trung) thì `exploreUrl` vẫn ghi được mà không phạm luật chữ
  cấm của repo: lưu từ khoá ở dạng **percent-code** ngay trong URL (`query=%E7%8E%84%E5%B9%BB`), file nguồn giữ
  **0** byte ngoài ASCII; đổi lại nhãn tab thì viết tiếng Việt có dấu. Cũng đo luôn: `POST /saveBookSource`
  **giữ nguyên** dấu tiếng Việt trong nhãn tab (khác `bookSourceName` chữ Hán của `twkan` bị thay bằng nhãn suy từ
  domain), nên bảng tab dịch được mà không sợ DB viết lại.
- Nhiều endpoint: `searchUrl` có thể nối bằng `&&`.

## D. Rule explore/search cần gì

Tám trường chuẩn: `bookList`, `name`, `bookUrl`, `author`, `kind`, `intro`, `coverUrl`, `lastChapter`.
Quy ước của ta: `ruleExplore` **7 khoá** (không `lastChapter`), `ruleSearch` **8 khoá + checkKeyWord** — giữ nhất quán
giữa các nguồn để cùng một harness đo được hết.

## E. Ảnh bìa trong danh sách

- Đọc attribute lạ bằng `@_src` (Jsoup `attr()`), không phải `@src`.
- Nếu site trả ảnh đệm chung: chặn đúng URL đó để app tự vẽ bìa mặc định (`##^https://<cdn>/book-image\.jpg$##`).
- Muốn bìa nét hơn: đổi path ảnh (ca macthu `/covers-nho/240/` → `/480/`) **bắt buộc** chuyển `coverUrl` sang `@js:`
  vì chuỗi rule thuần không thay được một phần của URL — việc này vẫn còn treo.
