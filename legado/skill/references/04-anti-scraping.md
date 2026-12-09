# 04 — Chống thu thập: bảy lớp đã gặp và cách vượt (kèm số đo)

## Lớp 1 — Xáo trộn dữ liệu ngay trong HTML (case Feixingwen, 05-12)

Mục lục **bị trộn thứ tự**, `href` là mồi trỏ ngược về trang sách; dữ liệu thật nằm trong attribute:
`số thứ tự = data-coeb8b84`, `tên chương = data-co4a3ecd`, `đường dẫn thật (base64) = data-co4cb913`.
Chính script của site gọi `sort(parseInt(coeb8b84))`.

Cách vượt: `ruleToc.chapterList = @js:` — tách khối theo marker `BCsectionTwo-top-chapter`, đọc ba attribute,
`java.base64Decode`, sắp theo số, nối `host` từ `baseUrl`, trả **`Packages.java.util.ArrayList`** chứa chuỗi HTML
`<a href="...">tên</a>`. Đo: trang 1 = **100** mục, trang 2 = **47** mục.
Khuôn sẵn: [templates/js-toc-shuffled.js](../templates/js-toc-shuffled.js).

## Lớp 2 — Nội dung bị mã hoá (case Feixingwen)

HTML trang chương chỉ có ~**640–674** ký tự trần rồi tới ~14 đoạn mồi "Loading"; toàn bộ văn bản nằm trong blob
`d(base64, hex32)` mà site giải bằng CryptoJS. Khoá: `md5 = MD5(hex32)`, **16 ký tự đầu = IV**, **16 ký tự sau = key**,
`AES/CBC/PKCS5Padding`.

Cách vượt: giải **ngay trong `@js:`** bằng JDK (`Packages.javax.crypto.Cipher` + `Packages.android.util.Base64` +
`Packages.java.security.MessageDigest`) — **không WebView**. Đo: chương 444005078278214 ra **4 130 B HTML / 3 850 ký tự thô
→ 2 674 sau lọc**; chương 444005078822983 ra **3 568 B / 3 057 ký tự**.
Khuôn sẵn: [templates/js-content-aes.js](../templates/js-content-aes.js).

## Lớp 3 — Watermark nằm **sau** lớp giải mã (chính ca này làm lộ bug chậm nhất)

Watermark là ký tự chiều rộng 0, gắn **theo chương** chứ không theo truyện: blob chương 444005078278214 chứa
**192** lượt ở **dạng entity** (`&#8204;` — 7 ký tự ASCII cho một ký tự vô hình), blob chương khác = **0** lượt.
Vì `content` trả HTML đã qua `@js:` nên **`##` của rule không với tới**.

Cách vượt: một hàm `cl()` viết ngay trong `@js:`, quét **cả entity lẫn ký tự thật**, và gọi ở **mọi nhánh `return`**
(kể cả nhánh fallback). Đo lại: **0** ký tự vô hình, **0** entity.

## Lớp 4 — Site chặn thẳng máy chủ thu thập

Phân loại theo dấu hiệu đo được (status, header, thời gian bắt tay TLS) và đường xử lý hợp lệ: xem
[references/11-hard-sites.md](11-hard-sites.md). Riêng lớp captcha/khoá VIP: mục D của file đó.

| Case | Triệu chứng | Cách xử lý đã đo |
|---|---|---|
| `sto9.com` (26-11) | Cloudflare, sandbox nhận 403/503 | đổi UA + `enabledCookieJar` + `concurrentRate`; 4 lỗi chỉ máy thật mới lộ |
| `docln.net` (04-12) | điện thoại **bắt tay TLS không xong** với domain cũ | đổi sang `docln.sbs` — nguồn chạy, không đổi rule |
| `docln.net` (trước đó) | sandbox bị chặn **tuyệt đối** | biến **điện thoại thành proxy fetch**, moi HTML từ ngoại lệ Rhino (§14 experience) |
| `truyenfull.live` (26-11) | bìa danh sách mờ | fan-out có kiểm soát + memo theo URL (§11) |
| Ảnh đệm | cùng một URL bìa chung cho mọi sách | chặn bằng cặp `##`: đo `area52.mitecdn.com/book-image.jpg` = **1 291 B** so với bìa thật **42 809 B** |

## Lớp 5 — Template lẫn lộn và meta không ổn định

Feixingwen có **hai** template trang sách: `og:novel:*` chỉ xuất hiện ở **3/8** truyện (8 thẻ), **5/8** = 0 thẻ.
Quy trình bắt buộc: **`curl` ≥ 8 trang sách, đếm `meta[property^="og:novel:"]` từng trang** rồi mới chốt `ruleBookInfo`;
khối CSS chung (`div.BGsectionOne-top-right` với `p.title` / `p.author span a` / `p.category a[href^="/category/"]` /
`p.newestChapter span a`, `p.BGsectionTwo-bottom`, `div.BGsectionOne-top-left img@_src`) làm nhánh đầu, meta để sau `||`.

## Lớp 6 — Thẻ chết của chính site

`TocEmptyException` **không chắc** do rule: `curl /book/<id>/` và `curl /book/<id>/catalog/` — cả hai **404** ⇒ thẻ chết.
Đo: `108335933136965` chết, **8/8** thẻ khác cùng tab còn `/catalog/`. Kết luận: **không thêm fallback**, ghi rõ vào
`bookSourceComment`.

## Lớp 7 — JS nặng/obfuscate (case Sáng Tác Việt)

`chapterkey` tính bằng script obfuscate, Rhino quá chậm ⇒ dùng cầu nối **`java.evalWebView(url, js)`** (WebView Chromium
thật). HTTP vẫn làm bằng `java.get`/`java.post` (**không CORS**, gọi được cả host khác origin; hai tầng đệm sau
Jsoup vẫn soi ra cả `org.jsoup.*` lẫn `java.net.SocketTimeoutException`, nên đừng chắc là một engine duy nhất —
và nhớ `java.get` chỉ gọi HTTP từ **hai** tham số, xem 03 §H mục 5); chỉ đẩy phần `eval` sang WebView.
Đây là ngoại lệ **có chủ đích**, không phải mặc định — xem 01 §E để biết khi nào WebView **không** giúp.
