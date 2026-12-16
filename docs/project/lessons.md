# Bài học kinh nghiệm

Tài liệu này là bản gọn, đã kiểm chứng. Log gốc nằm ở `memory/episodic/lessons-learned.md`; nếu mâu thuẫn, ưu tiên file này và kiểm tra lại trên máy thật.

## Rhino và selector

- Chạy ES5: `var`, `function`; tránh `async/await`, `?.`, `??`, arrow function.
- Sau khi parse, ép về chuỗi bằng `+ ""` hoặc `String(...)`.
- Kiểm tra null trước khi gọi `.text()`, `.attr()`.
- `doc.select("a").first()` có thể là null.
- JSoup selector mặc định của Legado dùng `@` làm bước, không phải CSS đầy đủ. Ví dụ `class.bm-card@tag.a.0@textNodes`.
- CSS có dấu cách thường trả 0 kết quả; chỉ dùng `@css:` khi thật cần.
- JSONPath dùng `$.` hoặc `@json:`; XPath dùng `//` hoặc `@XPath:`.

## Book source Legado

- `sources.json` root là array object source, không phải array URL.
- Chỉ build từ `legado/books/*.json`; bỏ qua `skipped/`.
- Source chưa test không nên vào aggregate.
- Sau khi sửa, chạy `python3 scripts/catalog.py validate`.
- Không có `bookSourceUrl` là validator loại cả nguồn khỏi aggregate mà không báo thành lỗi riêng; kiểm tra số phần
  tử của `sources.json` sau mỗi lần `build` (hiện phải là **19**).

### Dựng lại kho nguồn 05-12-2026

- Kho nguồn hiện tại **copy nguyên trạng** từ repo nội bộ `hongtrantiende/novela-md3` (`eac542e88`), không viết lại
  rule: 19 nguồn / 284 812 B. Viết lại rule từ đầu sẽ đánh mất các bẫy chỉ tìm ra được bằng cách chạy thật.
- Hai khuôn `exploreUrl`: **mảng JSON** (17/19 nguồn, app render được flexbox tab) và **chuỗi** `Tên::URL`
  (wikicv 3 tab, damconuong nối bằng `&&` nên thành 207 tab trong một chuỗi 13 709 ký tự).
- `||` là "hoạc" nhưng `@css:` đứng sau `||` không được JSoup xử lý như CSS thật — đó là chỗ `hentaiz` và
  `hentaivietsub` còn nợ.
- Nguồn chưa bật trong `sources.json` của app trên máy (`nmkl`) vẫn nên nằm trong `legado/books/` kèm `customOrder`
  hợp lệ; đây là kho, hàng đợi đẩy lên app là việc riêng.

### Cherrymist Cafe (cherrymist.cafe) — nội dung mã hoá bằng font

- API `/api/chapters/<id>` trả `content` chứa ký tự PUA `U+E000–U+E0FF`; chữ thật nằm trong font `https://cherrymist.cafe/fonts/cipher/<family>-regular-<seed>.woff2`, seed lấy từ field `cipher.seed`.
- Font thật là Open Sans/Merriweather/Georgia/Poppins/monospace (name table `3.003;GOOG;OpenSans-Regular`); a–z A–Z bị **xoá khỏi cmap** nên chỉ PUA mới ra chữ.
- **Bảng ánh xạ chỉ phụ thuộc seed, không phụ thuộc family**: 5 family cùng seed có đúng 256 offset gom thành 52 nhóm glyph giống hệt nhau. Chỉ cần 1 bảng cho mỗi seed (seed 0–15).
- Bảng nằm trong `jsLib` của source: `CM_TB[seed]`, `cmDec()` tra `charCodeAt - 57344`. Kiểm tra seed bằng `(+seed)` chứ không dùng truthiness — `seed: 0` là value hợp lệ (`if(o.cipher.seed)` làm rơi xuống default và báo sai "chưa hỗ trợ").
- Dựng lại bảng cho seed mới: raster hoá glyph PUA của font seed đó và font seed đã biết bảng (12) bằng fontTools (`DecomposingRecordingPen` + scanline tự viết, môi trường không có freetype/PIL), khớp bitmap theo Hamming distance; kết quả phải là song ánh đúng 52 chữ a–zA–Z.
- Nguồn Cherrymist chỉ tồn tại trên máy + bản backup `.qoder/sources/cherrymist-cafe.json`; không nằm trong `legado/books/` nên không vào `sources.json`.

## RSS source Legado

- Rule mặc định là JSoup, dùng `@`; không phải CSS thuần.
- `ruleDescription` không rỗng sẽ được app dùng làm nội dung và **không fetch trang bài**. Muốn đọc full content, để `ruleDescription: ""` và dùng `ruleContent`.
- `ruleContent` **được phép rỗng**: khi rỗng, app mở article bằng WebView của chính nguồn RSS — đây là chỗ duy nhất
  `preloadJs` có biến `java` để gắn nút "Thêm vào kệ". Nếu có nội dung thì phải là `@js:`; CSS/JSON thuần không đủ.
  Validator đã nới theo đúng thực tế này.
- Khi `ruleContent` là `@js:`, code chạy trong Rhino với `src`, `baseUrl`, `rssArticle`, `source`, `cookie`, `cache`, `java`.
- File xuất từ app là **array một phần tử**. Đặt thẳng vào `legado/rss/` thì validator báo "source must be an object";
  phải bóc `data[0]` ra object rồi mới lưu.
- `POST /saveRssSources` **không upsert**; phải `deleteRssSources` trước khi push lại source đã tồn tại.
- WS debug `ws://<phone>:1123/rssSourceDebug` nhận `{"tag":"<sourceUrl>"}`, chỉ test item đầu.
- Chi tiết hai nguồn đang có (27 tab / 33 tab, selector, `preloadJs`): `docs/legado/rss.md`.
- Lịch sử — `baomoi` (17 tab, desktop UA, parse `__NEXT_DATA__`, ảnh lazy trong `props.pageProps.resp.data.content.bodys`,
  `header` là **string**) và `truyenqq` (feed chapter mới, ảnh `img.lazy`): nằm ở backup
  `backup/pre-cleanup-20261205`, không còn trong repo.

## Vận hành repo

- `sources.json` ở root là array book source, `legado/rss/sources.json` là array RSS source; không sửa tay.
- Không di chuyển hay xoá `dict.zip` và các file dữ liệu từ điển/NLP ở root — app tải trực tiếp từ đó.
- Raw GitHub có cache; sau push có thể cần chờ hoặc purge.
- Mỗi lượt đổi cấu trúc phải cập nhật cả `README.md`, `.agents/AGENTS.md`, `docs/project/architecture.md` rồi đo lại số
  bằng `git ls-files` + `wc -c`, vì tài liệu toàn khẳng định kèm số đo.
