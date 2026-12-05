# 01 — Trần của rule engine (đọc code Kotlin, không đoán)

Mọi thiết kế rule ở folder này đều suy ra từ 5 chỗ trong `app/src/main/java/io/legado/app/data/entities/rule/`
và `.../lib/analyze/`. Đây là lý do một số cách viết "trông hợp lý" nhưng **chết im lặng**.

## A. Cách một chuỗi rule bị cắt

- `RuleAnalyzer.splitRule("&&", "||", "%%")` cắt theo toán tử nhưng **cân bằng `[]` và dấu nháy**.
  Hệ quả: `a[href^="/category/"]@text||meta[property="og:novel:category"]@content` an toàn — dấu `||` bên trong
  `[...]` không bị coi là toán tử. Nhưng chuỗi chứa `[` lẻ (selector viết sai) sẽ cắt loạn.
- `AnalyzeByJSoup.kt:514` (trong `SourceRule`): prefix `@CSS:`/`@XPath:`/`@Json:` chỉ bị cắt **một lần ở đầu rule**.
  ⇒ **các nhánh sau `||` KHÔNG cần và không nên lặp tiền tố engine.** Đây là bug đã sửa ở `hentaiz.json` /
  `hentaivietsub.json`.
- `AnalyzeByJSoup.getStringList`: `if (sourceRule.isCss) { lastIndex = ruleStrX.lastIndexOf('@'); getResultLast(element.select(part0), part1) }`
  ⇒ với rule CSS, phần **`@` cuối cùng** tách selector khỏi tên thuộc tính; selector chứa `@` trong attribute value sẽ gãy.
- `if (ruleAnalyzes.elementsType == "||") break` ngay sau nhánh không rỗng ⇒ **nhánh đầu tiên không rỗng thắng**,
  không có chuyện "gộp nhiều nhánh". Muốn fallback thật sự: đặt selector chắc chắn nhất lên **trước**.
- `AnalyzeRule.SourceRule.makeUpRule`: `rule.split("##")` → `[0]` rule, `[1]` regex, `[2]` thay thế; `size > 3` rơi vào
  `replaceFirst`. ⇒ **một rule chỉ có đúng MỘT cặp `##` dùng được làm replaceAll**; muốn chắn hai thứ
  (ví dụ nhãn rác + watermark) thì **gom vào CÙNG một cặp** bằng phép tuyển: `^(?:chan-rac)|(?:watermark)`.
- `AnalyzeRule.replaceRegex:491`: `compileRegexCache` → `result.replace(regex, replacement)` với `regex = pattern.toRegex()`.
  Java `Pattern` hỗ trợ `\uXXXX`, nên **viết ký tự vô hình dưới dạng escape là hợp lệ** và giữ file thuần ASCII.

## B. Kiểu dữ liệu mà `@js:` phải trả

| Chỗ gọi | Ép kiểu trong code | Phải trả | Nếu sai |
|---|---|---|---|
| `AnalyzeRule.getElements` (rule list, vd `chapterList`, `bookList`) | kết thúc bằng `it as List<Any>` | `new Packages.java.util.ArrayList()` rồi `.add(chuoiHTML)` | mảng JS thuần / chuỗi nối → **0 mục**, không exception |
| `AnalyzeRule.getString` (rule chuỗi) | segment **đầu tiên** mang `@js:` nhận **toàn văn HTML** làm `result`; binding `src` cũng chính là nội dung đó | chuỗi | chỉ cần `@js:` một bước, đừng `@html` rồi `@all` |
| `AnalyzeRule.getStringList` (`nextTocUrl`) | `if (result is String) result = result.split("\n")` | **một chuỗi** nối `\n` | trả List cũng chạy nhưng khó đoán thứ tự |
| URL chương | `BookChapterList.kt:238` gọi `getString(urlRule)` **không bật** `isUrl` | **URL tuyệt đối** | URL tương đối → chương rỗng |

## C. Thuộc tính tuỳ biến

`AnalyzeByJSoup.getResultLast:270-277`: mọi attribute tuỳ biến đi qua `element.attr(lastRule)`
⇒ đọc được `_src`, `content`, `href`, và cả `data-*`. Giá trị rỗng bị bỏ qua (coi như không khớp).
Đo thật: `@css:div.BGsectionOne-top-left img@_src`, `@css:meta[property="og:image"]@content`.

## D. `lastChapter` và nhãn rác

`lastChapter` **không** bị mục lục ghi đè (không có dòng gán `lastChapter =` trong luồng Toc) ⇒ nếu rule bắt trúng
thẻ `<a>` chứa cả nhãn nút (bốn cụm chữ Trung Quốc in trên khối chương mới nhất) thì chuỗi rác đó **đi thẳng vào UI**. Phải chắn bằng
nhánh `^(?:...)` trong cặp `##` duy nhất.

## E. Giới hạn JS: tại sao không dùng WebView

- `JsExtensions` **không có** md5/AES ⇒ phải gọi thẳng JDK qua `Packages.*`:
  `Packages.java.security.MessageDigest`, `Packages.javax.crypto.Cipher`, `Packages.android.util.Base64`.
- `java.evalWebView(url, js)` → `BackstageWebView` `loadDataWithBaseURL(url, html = <empty>)`: nạp **trang trắng**,
  script nội bộ của site không chạy ⇒ không với tới `CryptoJS` của site.
- `Mode.WebJs` (`@webJs:`) nạp đủ body và chạy script site nhưng **timeout 10 s** và vẫn phải viết JS ngoài.
- Rhino **không** có `Array.prototype.flat`, `String.prototype.matchAll` hạn chế; `new Packages...getInstance(...)` là
  lỗi điển hình (static factory không dùng `new`). Quên unescape `\/` trong base64 là lỗi kinh điển thứ hai.

## F. Harness offline mô phỏng đúng engine (dùng trước khi chạm máy)

- Python + bs4 tái hiện: `splitRule` ngoài `[...]`, `getResultLast` (attr), `makeUpRule` (một cặp `##`, `replaceFirst`
  khi size > 3). Khuôn: `.qoder/skills/legado-source-kit/templates/harness_rule.py` (lấy từ `/tmp/verify_info.py`).
- Node + shim `Packages.*` để chạy nguyên chuỗi `@js:` trích từ JSON, không viết lại tay.
- **Harness không thay được máy thật**: nó đã bỏ sót watermark dạng entity và ca hai template. Luôn chạy đủ 5 mốc.
