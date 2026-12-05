# 02 — Cú pháp rule, bản tra cứu nhanh

## A. Tiền tố kiểu (mode)

| Viết | Engine | Ghi chú |
|---|---|---|
| `@CSS:` (hoặc không ghi gì) | Jsoup selector | mặc định |
| `@XPath:` | XPath | chậm hơn CSS, dùng khi cần theo text |
| `@Json:` hoặc chuỗi bắt đầu `$` | JsonPath | cho API JSON |
| `@Regex:` hoặc chuỗi bắt đầu `:` | regex thô trên toàn văn | |
| `@Default:` | Jsoup default | |
| `@js:` | Rhino JS, **toàn bộ rule là JS** | binding: `result`, `src`, `baseUrl`, `java`, `Packages` |
| `<js>...</js>` | JS chèn giữa rule | dùng khi debug `java.log()` |
| `@put:` / `get('k')` | lưu / đọc biến trung gian | |

**Tiền tố chỉ cắt MỘT lần ở đầu chuỗi rule** (`AnalyzeByJSoup.kt:514`) ⇒ sau dấu `||` không lặp lại `@css:`.

## B. Toán tử

| Toán tử | Nghĩa | Đo / ràng buộc |
|---|---|---|
| `\|\|` | dự phòng, **nhánh đầu không rỗng thắng** | `break` ngay sau nhánh khớp (`AnalyzeByJSoup.getStringList`) |
| `&&` | nối bước / chọn lồng | |
| `%%` | (RuleAnalyzer hỗ trợ) | ít dùng, tránh nhầm |
| `##` | replaceAll regex | **chỉ MỘT cặp mỗi rule**; `size>3` → `replaceFirst` |
| `<` | giá trị mặc định khi rỗng | |
| `$` | JsonPath | |
| `{{ ... }}` | JS nội tuyến | |

**Khuôn `##` chuẩn cho "chắn nhiều thứ một lúc"** (đã đo trên máy, Feixingwen):

```
@css:div.BGsectionOne-top-right p.newestChapter span a@text||meta[property="og:novel:lastest_chapter_name"]@content##(?:^<prefix-rac>\s\S*\s)|(?:&#820[4-7];|&#x200[b-fB-F];|&zwnj;|&zwj;|&lrm;|&rlm;|[\\u200b-\\u200f\\u2060-\\u2064\ufeff])##
```

- Một cặp `##`, bên trong là phép tuyển `(?:A)|(?:B)`.
- Watermark viết **cả hai dạng**: entity (`&#8204;`, `&#x200b;`, `&zwnj;`...) và ký tự thật qua escape `\uXXXX`
  — Java `Pattern` hiểu `\uXXXX`, file vẫn thuần ASCII.
- Muốn thế chuỗi chứ không xoá: `##pattern##chuoi-thay##`.

## C. JS nội tuyến — quy tắc sống còn

- Luôn `String(x)` trước khi nối chuỗi; Rhino trả `ConsString` → `ClassCastException` khi đưa vào hàm `java.*`.
- `chapterList` **phải** trả `Packages.java.util.ArrayList`.
- escaping trong JSON: `\\/` cho dấu `/` trong regex, `'` trong chuỗi JS → `\'` — nên sinh file bằng
  Python `json.dump` (như `/tmp/gen_fxw.py`) thay vì sửa tay.
- Check danh sách API có thật: chỉ dùng `java.*` có trong `JsExtensions.kt` (`get`, `post`, `md5Encode`,
  `base64Decode`, `evalWebView`, `log`, `put`, `get`, `cancel`, `toast`...), thứ khác phải qua `Packages.*`.

## D. URL và phân trang

- `searchUrl`: `{{key}}` từ khoá, `{{page}}` trang; nối nhiều URL bằng `&&` nếu site có nhiều endpoint.
- `exploreUrl`: `Nhãn::URL` (dạng chuỗi) **hoặc mảng JSON** `[{"title","url"}]` — fork này chuẩn hoá `&&`/xuống dòng
  thành khoảng trắng nên chuỗi dễ **dính thành 1 tab**; mảng JSON là chắc ăn.
- `{{bookUrl}}`, `{{bookName}}`, `{{key}}`, `{{page}}`, `<column>`, `{{chapterUrl}}`, `{{result}}` dùng được trong rule.
- URL tương đối app tự nối theo `baseUrl` của trang đang đọc — **trừ** `ruleToc.chapterUrl` (không bật `isUrl`).
