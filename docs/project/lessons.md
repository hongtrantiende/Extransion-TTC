# Bài học kinh nghiệm

Tài liệu này là bản gọn, đã kiểm chứng. Log gốc nằm ở `memory/episodic/lessons-learned.md`; nếu mâu thuẫn, ưu tiên file này và kiểm tra lại trên máy thật.

## Extension VBook

### Metadata mã hoá

Mọi extension có `metadata.encrypt: true` dùng chính metadata trong `plugin.json` làm khoá/salt để giải mã file. Sửa `name`, `author`, `version`, `source`, `description` hoặc `type` có thể làm app không giải mã được và crash. Hiện có 55 zip như vậy, gồm `wiki-dich`, `qmbook`, `07br`, `roads-team`.

- Không “chuẩn hoá” metadata của extension đã mã hoá.
- Khi cập nhật, giữ nguyên zip gốc và entry root gốc.
- Không pack lại từ source nếu không có metadata khớp.
- Nếu buộc phải sửa, test lại trên máy thật ngay.

### `page.js` trả array URL

`page.js` phải trả về array chuỗi URL:

```js
["https://example.com/truyen/1/trang-2", "https://example.com/truyen/1/trang-3"]
```

Không trả array object kiểu `[{name, link}]`; engine sẽ trả mục lục rỗng dù studio test có thể vẫn qua.

### `detail.js` phải có `host`

Object detail cần `host` để app phân giải URL tương đối cho toc/chap:

```js
return Response.success({
    name: name,
    cover: cover,
    host: "https://m.example.com",
    author: author,
    description: desc
});
```

Thiếu `host` thường làm mục lục rỗng hoặc chương không tải được.

### Tên và cấu trúc

- Tên hiển thị nên là Latin/domain ngắn (`douyinxs`, `qidian`), dễ gõ trên điện thoại.
- Thư mục source trùng ID extension.
- `plugin.json` cục bộ dùng đường dẫn phẳng: `"home": "home.js"`, không phải `"src/home.js"`.
- Icon lấy từ favicon/trang chủ chính thức; lưu `vbook/icons/<id>.png`.
- Favicon thường là ICO dù đặt tên `.png`; phải decode và encode lại PNG thật, đồng thời cập nhật `icon.png` trong zip.
- Root icon và icon trong zip phải giống nhau; app có thể dùng một trong hai.

### Ảnh bìa

- Trang home/gen phải có cover; cover rỗng là lỗi UI.
- Nếu HTML không có cover, tìm API hoặc công thức ảnh.
- `douyinxs` dùng công thức:
  ```text
  coverId = floor(bookId / 6) - 1
  subDir  = floor(coverId / 1000)
  cover   = https://img.douyinxs.com/{subDir}/{coverId}/{coverId}s.jpg
  ```

### Phân trang và WAF

- `nextPage` là chuỗi số tăng dần: `String(parseInt(page, 10) + 1)`.
- Qidian có thể chặn HTML tĩnh; dùng API AJAX và token CSRF lấy từ `localCookie.getCookie("https://m.qidian.com")`.
- Cookie của extension tồn tại qua các lần chạy app; cookie/WAF cũ có thể làm server trả 500. Xoá cache hoặc dùng debug build để xoá `shared_prefs/novel_reader_prefs.xml`.
- Tadu dùng `a.bookInfo`, ảnh `data-src`, tiêu đề `h2`; trang 2 gọi `/rank/listContinue?...&pageNum=2`.

### Video stream nhiều lớp

- HHTQ: trang tập → iframe player → trang embed → iframe `data-src` → URL `.m3u8`; URL này có thể là **trang HTML player**, không phải playlist. Fetch với `Referer` đúng origin của player (`https://yanhh3d.chat/`) rồi đọc `data-obf`.
- `data-obf` là base64 JSON `{sU,pU,eK,hD}`. Dùng `pU` (playlist plain); `sU` là wrapper `#ENC-AESGCM` (AES-GCM key `eK`, IV trong dòng `#ENC-AESGCM;iv=`) và giải mã ra cùng playlist. Không trả `sU` thẳng cho player.
- Segment HHTQ là file `.png` polyglot: 120 byte PNG + prefix, MPEG-TS thật bắt đầu ở offset 271. ExoPlayer HLS có fallback `TsExtractor` và tự tìm sync byte trong buffer, nên vẫn đọc được; nếu player khác lỗi, cần proxy strip prefix.
- Trang tập có hai bộ `.ep-tile` (thuyết minh/vietsub) trùng tên; dedupe theo path và ưu tiên URL có `server=vietsub`.
- Trang tìm kiếm và `?today=1` chỉ có trang 1 (trang 2 trả 404); chặn `page > 1` thay vì ghép URL.
- `chap.js` video trả object `{data, type:"native", headers:{User-Agent, Referer}, host, timeSkip}` vì CDN cần header riêng; không trả chuỗi trần nếu stream cần `Referer`.

## Rhino và selector

- Chạy ES5: `var`, `function`; tránh `async/await`, `?.`, `??`, arrow function.
- Sau khi parse, ép về chuỗi bằng `+ ""` hoặc `String(...)`.
- Kiểm tra null trước khi gọi `.text()`, `.attr()`.
- `doc.select("a").first()` có thể là null.
- JSoup selector mặc định của Legado dùng `@` làm bước, không phải CSS đầy đủ. Ví dụ `class.bm-card@tag.a.0@textNodes`.
- CSS có dấu cách thường trả 0 kết quả; chỉ dùng `@css:` khi thật cần.
- JSONPath dùng `$.` hoặc `@json:`; XPath dùng `//` hoặc `@XPath:`.

## Đóng gói và test

- Không sửa zip bằng tay; sửa source rồi `pack`.
- Trước khi test, cài dependency studio: `cd vbook/studio && npm ci`.
- Test trên máy thật: `node vbook/studio/studio.js test <ext-id>`.
- Test phải qua home → detail → toc → chap; không chỉ kiểm tra file JS chạy trên PC.
- Nếu sửa JS mà app vẫn dùng code cũ, tắt/bật Web Server hoặc force-stop app để xoá cache Rhino.
- Novela/Legado nhận extension qua `POST /uploadExtension` (multipart zip); response `{"data":true}` nhưng `/test` vẫn có thể trả code cũ theo tên extension cho tới khi khởi động lại app.
- `/install` là endpoint của Novel Reader/VBook, không có trên Novela/Legado (trả 404); studio tự chọn `/uploadExtension` khi thấy `/getBookSources`.
- Kiểm tra trang 2+ bằng debug riêng; `nextPage` đúng chưa đủ, phải xác nhận dữ liệu trang 2.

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

- `plugin.json` root là object `{metadata, data[]}`; `data` mới là array.
- `zips/-1.zip` là placeholder hợp lệ của `m.xtyxsw.org`; không xoá.
- Tất cả extension đều có icon PNG; web vẫn fallback khi ảnh lỗi tải.
- `index.html` fetch `plugin.json`; mở qua HTTP, không mở `file://`.
- Raw GitHub có cache; sau push có thể cần chờ hoặc purge.
