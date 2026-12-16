# Lessons Learned & Discoveries

This log tracks lessons learned, resolved bugs, and database or configuration patterns discovered during work.

---

## 📅 2026-07-19
### Deduplication and De-duplication in Novela APK
- **Issue**: Novela APK loaded only 195 extensions out of 231 registered in `plugin.json`.
- **Cause**: The Kotlin code in `ExtensionViewModel.kt` groups the catalog entries by normalized slug:
  `allExts.groupBy { it.name.toSlug() }.map { list.maxByOrNull { it.version } ?: list.first() }`
  There were 25 groups of duplicates in `plugin.json` (such as `alicesw.com`, `truyenfull.today`, etc.), leading to duplicate entries being dropped, reducing the list from 231 to exactly 195 items.
- **Resolution**: Ran a deduplication script to filter duplicate items out of `plugin.json` and sync the hardcoded `sourcesData` in `index.html` to have only 195 unique extensions. The script kept the highest version, scored zip paths to select the cleanest, and cleaned up orphaned `.zip` files under `zips/` and orphaned `.png` files under `icons/`.

### Cập nhật domain extension đã đóng gói và vòng lặp test (lane extension, đã gỡ)
- **Discovery**: When resolving domain name updates for extensions, the domain inside the packaged ZIP (e.g. in `plugin.json` and `src/config.js` of the extension itself) might differ from the domain recorded in the master repo index `plugin.json`.
- **Workflow**: A script `patch_ext.js` was written to unpack target extensions to `extensions/`, scan for both CLI-passed old domain and internally recorded domains, replace all matching occurrences with the new domain in all `.js` and `plugin.json` files, run device tests via `node studio.js test <extId>`, and pack them back via `node studio.js pack <extId>` (updating versions in local and master indices).
- **Result**: Successfully updated 10 redirected extensions (including `say-hentai`, `cmanga`, `qmbook`, `07br`, `roads-team`, `80qishu`, `ac-qq`, `anime-hay`, `nguoi-lao-dong`, and `ptwxz`). Extensions with HTTP 403 (Captcha) were skipped as requested.

### wikidich.net / wikidichvn.com Domain Mapping Test
- **Discovery**: `wikidich.net` does not have active IPv4 DNS A records (`ENODATA`), while the current live version is `wikidichvn.com`. 
- **Fix**: Extracted `wikidich.zip` to `extensions/wikidich`, updated internal domains from `wikidich.com.vn` to `wikidichvn.com` in `plugin.json` and `src/config.js`, tested successfully on device (parsed 8,498 characters from a sample book chapter), packed and updated version to 2.

### wikicv.net (wikicv) Domain Mapping Update
- **Discovery**: `wikicv` (Wikidich Convert) is a separate version of the extension from `wikidichvn.com`. The original display name is `Wiki Dịch` and its working domain is `https://wikicv.org` (verified active).
- **Fix**: (ghi chú lại sau khi gỡ lane extension) Đã xoá bản đổi tên `wikidich.org` tự đặt và tải bản `wikicv` đã kiểm chứng từ kho registry tùy chỉnh của chợ extension, qua endpoint `api/registry` với định danh `...175573b4.json`. Extracted to `extensions/wikicv.net`, updated the author inside its `plugin.json` metadata to `Novela`, packed as `zips/wikicv.net.zip` with version 28, and updated the root catalog `plugin.json` to match.

### truyenfull.today (truyen-full) Domain Mapping Update
- **Discovery**: `truyenfull.today` is offline/blocked. The new active domain name is `https://truyenfull.live`.
- **Fix**: Extracted `truyen-full.zip` to folder `extensions/truyen-full`. Replaced the internal domain `https://truyenfull.today` with the new active domain `https://truyenfull.live` in `plugin.json` and `src/config.js`. Renamed the extension entry display name to `truyenfull.live` inside local metadata and master `plugin.json` to prevent catalog duplicates, bumped version to 14, and repackaged.

### Deleted Obsolete Extensions
- **Fix**: Removed the following 5 obsolete/unreachable extensions from the catalog (`plugin.json` at root), deleted their compiled zip files from `zips/`, and deleted their cached icon files from `icons/`:
  - `wevino.store` (`anime-hay.zip`)
  - `iq.com` (`iqiyi.zip`)
  - `youku.tv` (`youku.zip`)
  - `motchillzc.cc` (`motchill-1.zip`)
  - `envasion.net` (`motchill.zip`)

### Hentai Extensions Update
- **Fix**: (ghi chú lại sau khi gỡ lane extension) Đã xoá/ghi đè extension `hentaivietsub.com` cũ bằng bản đã kiểm chứng tải từ cùng kho registry tùy chỉnh, qua endpoint `api/registry` với định danh `...d77fb523.json`. Added the new `HentaiZBot` extension from the same registry. Both extensions were extracted locally to `extensions/`, the metadata author updated to `Novela`, and packaged to `zips/hentaivietsub-com.zip` and `zips/hentaizbot.zip` respectively. Extracted and mapped the icons to `icons/` and updated `plugin.json` at root.

### Encrypted Extensions Metadata Constraint
- **Discovery**: Encrypted extensions (e.g. `Wiki Dịch`/`wikicv.net`, `qmbook`, `07br`, `roads-team`) use metadata fields (such as `name`, `author`, `version`, `source`, `description`, or `type`) as a key/salt for decrypting files in the client app (Novela/Legado). Modifying `plugin.json` inside the zip or root catalog to change author/version/name breaks the decryption and causes the extension to crash/fail to load. There are currently 55 zips with `metadata.encrypt: true`.
- **Fix**: Preserved the exact original zip and matching metadata (`name: "Wiki Dịch"`, `author: "<tac gia cu>"`, `version: 27`) for `wikicv.net.zip`.
- **Bulk-normalization rule**: Never normalize `author`/`description`/`version`/`type` for any zip with `metadata.encrypt: true`; keep both the zip metadata and root entry original. Normalize only non-encrypted extensions.

### Định dạng trả về của `page.js` trong extension đã đóng gói
- **Discovery**: The `page.js` script (for chapter catalog pagination) must return a plain array of string URLs (e.g., `["https://m.douyinxs.com/..."]`), NOT an array of objects. Returning objects like `[{ name: ..., link: ... }]` will fail the native Legado parsing engine on the phone and result in an empty chapter list (even if the `studio.js` test pipeline passed).

### detail.js `host` Field Requirement
- **Discovery**: The book details object returned by `detail.js` must include the `host` field (e.g., `host: "https://m.douyinxs.com"`). If `host` is omitted, the phone app cannot resolve relative URLs for pagination and chapters catalog, leading to empty list screens.

### Mathematical Cover Mapping for `douyinxs`
- **Discovery**: The `抖音小说` (`douyinxs`) category list doesn't include cover image elements. However, we discovered a direct mathematical formula mapping book ID to its cover image path:
  - `coverId = Math.floor(bookId / 6) - 1`
  - `subDir = Math.floor(coverId / 1000)`
  - URL is `https://img.douyinxs.com/{subDir}/{coverId}/{coverId}s.jpg`
  This enables dynamic and fully correct cover rendering on the explore/home tab of the extension.

### Naming Conventions and Symlinking
- **Convention**: Folder names inside `extensions/` must be alphanumeric (like `douyinxs` or `qiyuedu8`) and synchronized with registry IDs. We renamed `douyinxs-com` to `douyinxs` and `qiyuedu8-top` to `qiyuedu8` to follow consistent naming without `-com` / `-top` suffixes, updated root `plugin.json` registry path mappings, packed version 6/3, and pushed to GitHub.

---

## Quy chuẩn phát triển và kiểm thử extension đóng gói cho fork Legado

Dưới đây là tổng hợp toàn bộ quy chuẩn bắt buộc và kinh nghiệm đúc kết từ việc phát triển các tiện ích nguồn truyện Trung Quốc gần đây (như `douyinxs` và `qidian`):

### 1. Đặt Tên hiển thị & Cấu trúc thư mục (Latin/Domain Only)
- **Tên hiển thị (`name`)**: Luôn sử dụng tên Latin hoặc tên miền viết tắt của nguồn (ví dụ: `douyinxs`, `qidian`). Không được dùng chữ Trung Quốc (như `抖音小说`, `起点男频`) hay các hậu tố dư thừa `-com`, `-top`. Việc này giúp người dùng dễ dàng gõ tìm kiếm nhanh trên bàn phím điện thoại.
- **Thư mục code**: Đặt tên thư mục chứa mã nguồn trong `extensions/` trùng với tên hiển thị Latin (ví dụ: `extensions/qidian/`).
- **Phẳng hóa plugin.json**: File `plugin.json` cục bộ phải ánh xạ tên file script dạng phẳng (ví dụ: `"home": "home.js"` chứ không được có tiền tố `"src/home.js"`).

### 2. Biểu tượng Tiện ích (Extension Icon)
- Bắt buộc phải tải favicon gốc chính thức từ trình duyệt hoặc trang chủ của chính nguồn đó (ví dụ: `https://www.qidian.com/favicon.ico`).
- Tệp icon phải được lưu làm `extensions/<extId>/icon.png` và sao chép ra `icons/<extId>.png` ở thư mục gốc của repository.

### 3. Ảnh bìa truyện tại Trang chủ (Explore/Home Cover)
- Trang chủ (Explore tab tải từ `home.js` -> `gen.js`) bắt buộc phải load được ảnh bìa truyện (`cover`).
- Trường hợp HTML tĩnh của nguồn không có ảnh bìa (như `douyinxs`): Phải tìm công thức tính toán toán học để map từ Book ID ra link ảnh bìa động, hoặc gọi API AJAX phụ để lấy, tránh để trống.

### 4. Chi tiết truyện (Detail Page Cover & Host)
- Khi người dùng bấm vào chi tiết truyện (`detail.js`), kết quả trả về bắt buộc phải có:
  - Ảnh bìa truyện (`cover`).
  - Tên tác giả (`author`) và Mô tả (`description`).
  - Trường `host` (ví dụ: `host: "https://m.qidian.com"`): Cực kỳ quan trọng để hệ thống trên điện thoại phân giải các đường dẫn tương đối của mục lục và chương truyện.

### 5. Phân trang Danh sách (Explore Pagination)
- Khi người dùng vuốt danh sách truyện xuống dưới, hệ thống phải tự động tải được Trang 2, Trang 3.
- Giá trị `nextPage` trả về phải là một chuỗi số trang tăng dần: `String(parseInt(page) + 1)`.
- **Khắc phục WAF/Redirect chặn phân trang tĩnh (như Qidian)**:
  - Phải sử dụng API AJAX động thay thế cho cào HTML trang tĩnh.
  - Tận dụng đối tượng toàn cục **`localCookie`** trên điện thoại để lấy cookie chứa Token CSRF: `let cookieStr = localCookie.getCookie("https://m.qidian.com");`.
  - Cắt lấy `_csrfToken` từ chuỗi cookie này và đính kèm làm tham số truy vấn của API AJAX: `_csrfToken=TOKEN`.

### 6. Mục lục chương (TOC) & Nội dung chương (Chap)
- **TOC (`toc.js`)**: Phân tích toàn bộ liên kết chương trong trang mục lục. Đánh dấu `pay: true` đối với các chương VIP/trả phí.
- **Nội dung chương (`chap.js`)**: Lấy tất cả văn bản chương (thường nằm trong các thẻ `<p>`), loại bỏ khoảng trắng thừa và nối lại bằng ký tự xuống dòng `\n`. Hỗ trợ đệ quy/phân trang phụ trong chương nếu trang truyện gốc chia một chương thành nhiều trang nhỏ.

### 7. Quy trình Kiểm thử bắt buộc (On-Device Testing)
- **Kiểm thử Pipeline tự động**: Chạy lệnh `node studio.js test <extId>` để kiểm tra tuần tự cả 4 bước (Home -> Detail -> TOC -> Chap) trực tiếp trên trình thông dịch Rhino của điện thoại. Pipeline kiểm thử phải báo `🎉 THÀNH CÔNG!` mới được xem là hoàn thành.
- **Kiểm thử Phân trang (Page 2+)**: Viết script debug riêng (ví dụ: gửi payload chạy thử file `gen.js` với tham số `page = 2` tới endpoint `/test` của điện thoại) để xác nhận dữ liệu của trang tiếp theo được trả về chính xác trước khi xuất bản.
- **Xóa Cache điện thoại**: Khi chỉnh sửa mã nguồn JS và cài đặt lại nóng, nếu gặp lỗi không thay đổi, hãy thực hiện tắt/bật lại **Dịch vụ Web** hoặc tắt hẳn chạy ngầm ứng dụng **Novela** trên điện thoại để xóa hoàn toàn cache Classloader của Rhino.

### 🍪 Cookie Persistence & Mobile WAF Challenge Issues (Zongheng & Tadu)
- **Discovery**: In Legado/Novela, extension cookies are persistent across app process runs. They are stored inside `shared_prefs/novel_reader_prefs.xml` under `<string name="ext_cookies_<extId>">` and inside Android WebView storage `./app_webview/Default/Cookies`.
- **Constraint**: If Zongheng's mobile site (`m.zongheng.com`) returns HTTP 500 on the phone but 200 on PC, it is because Zongheng's server detects stale session/WAF cookies stored in the phone's CookieJar and crashes. 
- **Debug workflow**: Since release builds (`io.legato.kazusa`) are not debuggable, we cannot use ADB `run-as` to delete cookie storage files. Wiping cookies via `localCookie.setCookie` doesn't clear them fully due to domain/wildcard mismatches. The only way is to clear the cache manually in the app settings, or switch to a debug build (`io.legato.kazusa.debug`) and run `adb shell run-as io.legato.kazusa.debug rm -f shared_prefs/novel_reader_prefs.xml` followed by a force-stop and restart.
- **Tadu Selector Patterns**:
  - Tadu (`m.tadu.com`) is a great alternative Chinese site with no WAF redirections.
  - Category list selector uses `a.bookInfo` for elements, `img` attribute `data-src` for cover, `h2` for title, and `div.info div` for category/tags.
  - Page 2 is fetched from the AJAX endpoint `/rank/listContinue?readLike=0&countType=hour72&pageNum=2`.

---

## 📅 2026-10-21

### Legado/Novela RSS Sources — syntax, content flow, lazy images

- **Rule syntax**: Legado RSS rules default to **Jsoup selector**, not raw CSS. Use `@` as the step separator with a final `text/textNodes/ownText/href/src/html/all`, e.g. `class.bm-card@tag.a.0@textNodes`. A CSS selector containing spaces (`.bm-card-header a`) returns 0 matches; use `@css:` only when CSS is really needed. JSONPath is `$.` / `@json:`; XPath is `//` / `@XPath:`.
- **Full content trap**: `ReadRssViewModel` shows `article.description` as the article body when it is non-empty and **does not fetch the content page**. To read the full article, leave `ruleDescription` empty and use `ruleContent`. This was the cause of the "tap article, blank content" bug on Báo Mới.
- **API is not upsert**: `POST /saveRssSources` does not update an existing `sourceUrl`. Always `POST /deleteRssSources` (array of `{sourceUrl, sourceName}`) before saving changes. After changing rules, refresh the RSS list (or delete/re-add) because article objects may keep the old description.
- **WS debug**: `ws://<phone>:1123/rssSourceDebug` expects `{"tag":"<sourceUrl>"}` (an object, not an array). It parses only the first list item; with `ruleDescription` empty it also parses the content page and prints the body (`state 20`), ending with `CLOSE 1000`. It is a first-item smoke test, not a full-source test.
- **Lazy images**: Báo Mới returns `<img src="data:image/gif;base64,1px...">` in the static DOM; the real URLs live in `__NEXT_DATA__` at `props.pageProps.resp.data.content.bodys` (`type: "text"` / `"image"`, `content` holds the real absolute image URL). `class.content-body@html` only returns placeholders. The fix is a `@js:` content rule that parses `__NEXT_DATA__` and rebuilds `<p>` / `<img>` in order, with a meta-description fallback.
- **JS content rules**: `@js:` runs in Rhino with bindings `src` (raw page body), `result`, `baseUrl`, `rssArticle`, `source`, `cookie`, `cache`, `java`. Use ES5 (`var`, `for`); `JSON.parse` works. The script's final value is the content. For lazy/dynamic sites this is the reliable escape hatch.
- **Content test trick**: Create a temporary RSS source with `sourceUrl` and `sortUrl` both set to a sample article URL, `ruleArticles: "html"`, `ruleTitle: "tag.title.0@textNodes"`, `ruleLink: "link[rel=canonical]@href"`, `ruleDescription: ""`, and the JS `ruleContent`. The debug then fetches that article and prints the generated HTML, so the content rule can be verified before touching the real source.
- **Site specifics**: Báo Mới has no public RSS (`/rss/*` → 404); it needs a desktop `User-Agent` and HTML rules. The article body JSON is in `__NEXT_DATA__`; list cards use `.bm-card`, `.bm-card-header a`, `.bm-card-image img`, `.content-time`. `header` is a JSON **string**, not an object.
- **Reference**: full playbook at `memory/semantic/legado-rss-sources.md`; operational version at `docs/legado/rss.md`.

### Repo reorg (2026-10-21)
- **Root catalog schema**: `plugin.json` is an object `{metadata, data[]}`; only `data` is the 192-entry array. A validator that assumes a top-level array fails.
- **Path contract**: (ghi chú lại sau khi gỡ lane extension) URL raw của app được dựng từ `path`/`icon` từng entry; khi dời package phải dời cả hai thư mục zips và icons của lane rồi cập nhật catalog, tuyệt đối không hardcode URL `main/zips` cũ.
- **Mock cleanup**: build `sources.json` only from `legado/books/*.json`; keep `skipped/` out. 5 active, 2 skipped after cleanup.
- **Studio pack limits**: `pack` increments version and creates a zip, but does not copy the icon into the lane icon folder or add a new catalog entry. Do those manually for new extensions.
- **Web**: `index.html` must fetch `plugin.json`; it needs HTTP, not `file://`. Two empty-icon entries need fallback UI.
- **Validation**: `python3 scripts/catalog.py validate` catches missing zips/icons, bad books/RSS and accidental `sourcesData` re-introduction.



## 2026-12-06

### Rhino rejects top-level `return` in `@js:` rules (source `metruyenaudio`)
- **Issue**: First on-device run of the new audio source failed on all five debug targets with
  `com.script.ScriptException: org.mozilla.javascript.EvaluatorException: invalid return (<Unknown Source>#1)`.
  The same rules produced correct results in the offline Node harness.
- **Cause**: The app hands each `@js:` payload to Rhino as a *script*, not as a function body, so a bare
  top-level `return` is a compile error. The offline harness used `new Function(names, body)`, which wraps the
  body in a function and therefore accepts bare `return`.
- **Fix**: Every generated rule now goes through one `js()` helper that emits `@js:(function(){ ... })()`.
  Audited the 19 existing sources: 14 already use `(function`, the rest end with a trailing expression
  (`sang-tac-viet` ends with `res`), none uses a top-level `return`.
- **Rule going forward**: an offline harness must evaluate rules the same way the app does. Either prefix with
  `return ` only for `(function` bodies, or run both shapes and compare.

### Next.js flight payload replaces long strings with `$NN` references
- **Discovery**: On `metruyenaudio.online`, `story.description` for some books is the literal `"$38"` because
  React Server Components hoist long text into a separate `T` chunk. Parsing the object offline looked fine
  (fixture-dependent), but the device showed `$38` in the book intro field.
- **Fix**: When the parsed value is empty or matches `/^\$\d+$/`, fall back to
  `java.getElements('meta[name=description]')` and read `attr('content')`. Reject the SEO template
  ("Doc va nghe ... online mien phi.") so books that genuinely have no description stay empty instead of
  showing marketing copy on the shelf.

### One site, two card layouts
- **Discovery**: `/kham-pha` renders `<article>` wrappers with `a.story-card-surface` and
  `h3.story-card-title`; `/bang-xep-hang` renders bare `<a>` cards with none of those classes. A rule anchored on
  the wrapper element returned 20 books on one tab and 0 on another.
- **Fix**: Anchor on the common denominator `a[href^="/truyen/"]`, deduplicate by slug (pages render each list
  twice: 40 anchors / 20 books), and read children by `tagName()` (`h2,h3,h4,p,span,img`). Same rule now yields
  20/20/31 items across the three measured layouts.

### Audio sources: `ruleContent.content` is the media URL
- **Discovery**: The fork plays audio through `AudioPlay.kt:190-197`, which uses the value of
  `ruleContent.content` as the playback URL; `ContentRule` has no dedicated audio field. Returning text (or an
  empty string) makes the app report a missing resource link.
- **Result**: `metruyenaudio` returns `https://metruyenaudio.online/api/audio/<id>`, which 302-redirects to a
  signed `media.metruyenaudio.online/audio-stream/<token>` URL (`audio/mpeg`, `accept-ranges: bytes`, token
  lifetime about six hours, no cookie required). Locked chapters produce an empty content and a clean
  `ContentEmptyException`.

### Paywall on metruyenaudio: `freeAt` schedule, not `isFree`
- **Discovery**: Chapters 2-5 of `ca-gioi-giai-tri…` report `isFree: false` and `coinPrice: 10`, yet
  `/api/audio/<id>` returns 200 with a real MP3, because their `freeAt` timestamps (16-19 Oct) had already passed.
  Chapters with `freeAt: null` return 403 `{"error":"Khong co quyen truy cap"}`. The site unlocks about one chapter
  per day at 10:00 UTC and sells the rest as coins (`/nap-coin`).
- **Fix**: `ruleToc.chapterList` now stores `o = isFree || freeAt <= now` and `ruleToc.isVip` reads that flag, so the
  badge tracks real playability instead of price. The comparison is done on ISO **strings** built with
  `getUTCFullYear()/getUTCMonth()/…` because Rhino's `Date.parse` is unreliable on `…T…Z` input.
- **Negative result (checked, no bypass)**: `/api/chapter/<id>`, `/api/story/<id>`, `/api/audio/<id>?preview=1`,
  `/api/books`, `/api/truyen/audio`, `/api/progress/<id>` all return 403 or 404 for a locked chapter. Media tokens
  are signed server-side, so locked chapters are not obtainable without an account and coins.

### `//` comments inside a `@js:` rule silently kill the rest of the rule
- **Discovery**: Rhino loads a rule as a script and the app stores each rule as a **single line**, so a `//` note in
  the middle of a JS body comments out everything after it. The offline harness still ran because Node keeps the
  newlines from the generator's multi-line body.
- **Fix**: the generator's `js()` helper now collapses the body to one line and then scans it, raising on any `//`
  that is not part of `https://`, `'//'`, `](` or `)//`. No rule can be emitted with a bare line comment.

### One left-to-right pass is the only correct RSC string un-escaper
- **Discovery**: flight/RSC payloads sit inside a JS string literal, so `"` appears as `\"` and a nested quote as
  `\\\"`. Sequenced replaces (`\"` first, then `\\\\`) corrupt descriptions that contain nested quotes, and the
  damage is invisible until a book with quotes in its intro is opened.
- **Fix**: `String(t).replace(/\\(.)/g, '$1')` - one pass, one escaped character consumed per step. Side lesson:
  the object marker searched before that pass must be quote-free; an earlier `indexOf('\\"movie\\":{')` silently
  missed after JSON re-escaping, and the loose `indexOf('movie')` matched `"movieId"`.

### Video sources: the segment extension lies, the bytes do not
- **Discovery**: `tutienhoi.com` serves the same stream under four keys. `hls_url`, `wrapped_hls_url` and
  `direct_hls_url` list segments named `0.css 1.js 2.ttf 3.woff2 4.svg 5.webp 6.png 7.jpg`, each file starting with
  the 95-byte PNG header `89 50 4E 47` before real MPEG-TS. `native_hls_url` serves plain `.ts` (first byte `0x47`,
  length divisible by `188`). Stripping the 95 bytes proves the disguised variant is genuine TS: PAT (tid 0, program
  1, PMT PID 4096), video stream type `0x1b` (H.264) PID 256, audio `0x0f` (AAC ADTS), PES/NAL histogram
  6 SPS / 6 PPS / 6 IDR / 534 non-IDR.
- **Result**: the content rule prefers `native_hls_url` and only falls back to the others. HHTQ hit the same trick
  with offset 271, so the offset is per-site and must be measured, never assumed.
- **Rule going forward**: for any video source, the offline harness must fetch master -> media playlist -> first
  segment and report lead bytes, TS offset and `mod188`. That is how playability gets argued before anyone presses
  play on a phone.

### Legado field typing: `wordCount` is Int, `ruleBookInfo.status` does not exist
- **Discovery**: returning `"143 tập · 2g00p"` from `wordCount` renders garbage because the field is an integer, and
  a `status` key inside `ruleBookInfo` is accepted by the file but ignored by the app (checked against
  `references/03-fields.md`).
- **Fix**: `wordCount` returns `String(o.total_episodes)` only; completion state ("Hoan thanh" / "Dang ra") is
  folded into `kind`. Duration lives in the chapter label where it is actually read.

### Explore lists need a container pass when the poster is a sibling of the link
- **Discovery**: on `/bang-xep-hang` and `/lich-phat-song` the cover `<img>` sits next to the `<a>`, not inside it,
  so an anchor-first pass returned 13 items with 13 empty covers. Reordering the three passes (tip cards ->
  container boxes -> bare anchors with an id-keyed poster map) fixed it to 13/13.
- **Second-order bug**: the bare-anchor pass must run last or it marks items as seen and starves the container pass.
  Also `aria-label` ("Xem <title>") duplicates the name, so guard with `alt !== nm` before writing it into `kind`.

### tutienhoi gates on User-Agent only, and its stream tokens die in minutes
- **Discovery**: without `User-Agent`, master, media playlist and segments all answer `403 text/plain`; with
  `okhttp/4.12.0` or a Chrome Android UA they answer 200. `Referer` and cookies are not required. Stream URLs carry
  short-lived tokens, so reusing a captured playlist returns 404.
- **Fix**: keep the Chrome Android UA in the source `header`, `enabledCookieJar: false`, and re-fetch the watch page
  before any measurement.

### No API on tutienhoi: eight probes, all dead ends
- **Discovery**: `/api/movies`, `/api/search`, `/api/detail`, `/api/player`, `/api/series-parts`, `/api/auth/me`,
  `/api/recommend`, `/api/v1/movies` all 404; `/api/player-log` is POST-only (405 on GET) telemetry. Only one
  distinct `/api/` string exists across 1.5 MB of captured HTML.
- **Result**: the source stays on the HTML/RSC path, which also keeps it inside robots.txt (`Disallow: /api/`).

### Aggregate metrics need a stated counting definition
- **Discovery**: recounting explore tabs gave 764/768 against the documented 935 because `damconuong.exploreUrl` is
  a single line joined with `&&` holding 207 `::` entries.
- **Fix**: count array elements; for string `exploreUrl` use `max(lines split on newline and &&, count of ::)`. With
  that definition 21 sources measure 974 tabs / 714 `{{page}}` / 209 `@js:`, and removing `tutienhoi` reproduces the
  previous 935 / 678 / 183 exactly. The definition is now written into the table it produces.

### An SSR blob is not delimited by `</script>`, and `_ROUTER_DATA` has no `window.` prefix
- **Discovery**: on `hongguoduanju.com` the payload starts at `>_ROUTER_DATA = {` (no `window.`) and the same script
  tag continues with `Object.assign(_ROUTER_DATA.loaderData[e],r)`, so slicing to `</script>` produced invalid JSON
  on every page. Slicing by brace counting works, but the string state machine is mandatory - braces inside titles
  unbalance the count - and the start index is `m.index + m[0].length - 1` because the matched regex already
  contains the opening brace.
- **Fix**: one shared brace-counting extractor embedded in every HTML-reading rule, proven on five fixtures
  (4 category pages 149-261 KB, 2 detail pages 208-313 KB).

### Rules generated without `return` pass a naive harness and return undefined on the app
- **Discovery**: wrapping rule bodies in `(function(){ ... })()` drops Rhino's script completion value, so the ten
  rules written as a trailing expression ran without throwing and yielded nothing. The harness reported them as
  green because it only counted exceptions.
- **Fix**: the generator's `js()` helper now asserts `"return " in body`; the harness compares types and item counts
  against the expectation table, which turned the run into a real 65/65 gate.

### When the primary play endpoint returns DASH, look for the fallback before declaring the source dead
- **Discovery**: 18 of 18 items on a category page resolved to `play_info` with `media-video-avc1` +
  `media-audio-und-mp4a`, separate `init_range`/`index_range` and a `kid` - two streams Legado cannot merge, and a
  keyed track the repo rules say not to touch. `POST /api/video/protected/fallback-play-info` with only
  `{"item_id"}` instead returns a single progressive MP4, verified by walking the box tree of a 256 KiB ranged
  fetch: `ftyp/moov/mvhd/trak/tkhd/stsd`, `avc1` + `mp4a` in one file, `moov` before `mdat`, 360x640, 178.86 s.
- **Caveat measured the hard way**: the fallback also serves trailer clips whose URL contains
  `/video/public/`, so that substring is a rejection test, not a success test.

### Server-changed free episode counts must be treated as unknown until the user opens the book
- **Discovery**: `accessible_episode_cnt` for one title read 3 in the morning and 5 in the afternoon on the same
  day, while `episode_cnt` stayed fixed. Locked episodes are absent from every field, so the source genuinely only
  has 3-5 chapters. URL TTL measured 2979-3716 s across 8 samples, so resolution has to happen at open time
  (`ruleContent`), never at toc build time.

### A documented signing SDK does not mean the endpoints require a signature
- **Discovery**: `hi.76e388bfaa.js` lists `/api/video/protected/` and `v\d+-(reading|hgweb).qznovelvod.com` as bdms
  signing targets, yet every tested endpoint answers anonymously - no Cloudflare, no UA requirement, no Referer, no
  cookie, no signature. Contrast `downloads.vntts.site` (needs Chrome TLS impersonation) and `tutienhoi.com` (403
  without a UA). Classify the blocking layer by measurement before writing any request-shaping code.


### Rhino hands Java a lazy ConsString, so java.get/java.post blow up only on the device
- **Discovery**: `hongguoduanju` resolved content fine in the offline harness (which proxies `java.post` through
  curl) and failed on the phone with `java.lang.ClassCastException: org.mozilla.javascript.ConsString cannot be
  cast to java.lang.String`. Rhino represents `a + b` as a lazy node, and `String(x)` returns that same node
  instead of flattening it.
- **Fix**: pass every string argument through `function SS(x) { return String(x).toString(); }` before handing it
  to `java.post` (URL, body, and any concatenated header value).

### A throwing java.post hides the HTTP status that explains a locked episode
- **Discovery**: the same rule produced an empty result for a comic series; a device-side diagnostic showed both
  play endpoints returning code `0`, i.e. the call had **thrown**, while the identical request from the sandbox
  answered `403 {"error": ...}`. Swallowing the exception erased the difference between "network broken" and
  "server refuses anonymous guests".
- **Fix**: return `[statusCode, body]` from the fetch helper (`0` meaning threw) and branch the user-facing
  message on it, so locked episodes print `[KHO CHAY] ... can tai khoan HongGuo` instead of a generic error.

### Offline green does not mean installed green
- **Discovery**: pushing `hongguoduanju` with `POST /saveBookSource` and running the five keys through
  `bridge_debug.py` reproduced Search 10 / Explore 24 x 3 / Toc 5 / real MP4 URLs - and exposed the two bugs above
  that 65/65 offline tests had never seen.
- **Fix**: any source that calls `java.*` from inside a rule must be bridge-tested before being called done.

### Rule-side java.get/java.post share the app's cookie jar - that is how a source logs in
- **Discovery**: A `hongguoduanju` probe set a cookie through the app (`https://httpbin.org/cookies/set?hgtest=1`)
  and then had the rule call `java.get('https://httpbin.org/cookies')`; the response was
  `{"cookies":{"hgtest":"1"}}`. The rule traffic therefore carries whatever session the user establishes in the UI.
- **Fix**: For any site whose extra content is behind a session, set `enabledCookieJar: true` and a working
  `loginUrl`, and let the rules inherit cookies - do not try to store credentials inside the source JSON.

### Source variables are not a reliable channel in this fork
- **Discovery**: `{{hgcookie}}` referenced from a rule threw `ReferenceError: "hgcookie" is not defined`, the
  measured `@js:` scope contains only `java`, `Packages`, `javax`, `net`, `getClass`, `JavaAdapter`,
  `JavaImporter` (no `app`, `api`, `getVar`, `getCookie`), and `POST /saveBookSource` silently dropped
  `bookSourceVariable`, `variables` and `loginCheckUrl` while keeping `loginUrl` and `enabledCookieJar`.
- **Fix**: Treat the saved source as a whitelist discovered by experiment: read the source back after every save
  and build only on fields that survive. Never design a rule around a variable before the fork proves it injects it.

### "Free" and "anonymous" are different gates
- **Discovery**: All 14 sampled `hongguoduanju` series reported `pay_type: 0` yet `accessible_episode_cnt = 5`, and
  locked episode ids appear nowhere in `/detail`, `/player`, `/category` or the sitemaps - so the limit was never
  about money and could not be lifted by choosing different episodes in the rule.
- **Fix**: When a site serves only part of a list, record both the price field and the access field before
  labelling the behaviour a paywall; if price says free, suspect the session and test with a login.


### `Label::URL&&Label::URL` in `searchUrl` parses but is dead weight - this fork only runs the first URL
- **Discovery**: Replacing one sangtacviet search URL with nine labelled URLs joined by `&&` made the phone fork
  parse them cleanly: debug search still returned 48 books, and the labelled `Lượt đọc tổng::...&sort=view`
  produced exactly the same leading book as the unlabelled `...&sort=view` URL while the default entry produced a
  different one. So the app strips the label before fetching, and the first entry is what runs when the user selects
  no label. Diacritics in the label are fine.
- **Fix**: Do not use labelled sub-sources for search options in this fork. A debug-bridge log that shows all nine
  labels parsed proves only that the string survives saving - it does not prove the UI exposes a picker. Ask for (or
  screenshot) the actual screen before documenting a user-visible behaviour. See the next lesson for what does work.

### Put user-chosen search options in the keyword itself - `{{…}}` inside `searchUrl` is the only live channel
- **Discovery**: With labelled sub-sources and source variables both dead, `searchUrl` still accepts JS expressions in
  `{{…}}`, and `key` is bound there. So `truong sinh#tuan` can be split inside the URL: one expression strips the
  `#tag` from `findinname`, another maps it to `sort=viewweek`. Cross-checking the leading book returned by the app
  against the leading book returned by the site for each sort matched four times out of four (default -> `view`,
  `#tuan` -> `viewweek`, `#khong` -> unsorted, `#moi` -> `new`), each returning 48 books, which also proves the tag
  really leaves the keyword (a leftover `#tuan` would return zero).
- **Fix**: For any site that exposes ordering in its search endpoint, ship the options as keyword suffixes plus one
  default that matches what the user asked for, and document the suffix list in `bookSourceComment`. Guard the
  mapping with `if (map[tag] === undefined) return keyword;` so a `#` typed for another reason is left alone.

### A Cloudflare-403 source is still crawlable - make the app print the page into the debug log
- **Discovery**: `twkan.com` answers 403 to every User-Agent sent from the sandbox, yet the same URL renders a full
  30-item listing inside the app on the phone. Setting `ruleExplore.bookList` to a one-line `@js:` that returns
  `new Packages.java.util.ArrayList()` containing just `String(result)` makes the debug log print the raw page as the
  "name" of a one-book list, and each extra field rule returning a small regex or `substring` slice reveals another
  piece of markup. That is how the whole listing contract was recovered without ever fetching the site directly.
- **Fix**: When the sandbox is blocked, probe through the bridge instead of abandoning the source - and remember the
  WebSocket log truncates long lines around 300 characters, so advance the `substring` offset (or add another field)
  to see deeper into the page. `##` must not appear inside a `@js:` rule: Legado treats it as replace-mode and the
  script dies with `unterminated string literal`. `references/09` and `experience.md` §29.

### Rule changes reach the phone only with `--save`, and the DB read-back is what the log actually reflects
- **Discovery**: Running `bridge_debug.py` with an edited `--src` file but without `--save` re-runs the rules that are
  still stored on the device. The log then shows failures from an older, genuinely broken version, which invited a
  completely wrong theory that the server truncated rules at 300 characters. Reading the source back with
  `GET /getBookSource?url=` and measuring each rule length showed the DB simply held the previous file.
- **Fix**: Always pass `--save` when the point of the run is to test a rule change, and when a result contradicts the
  file on disk, read the stored source back and compare lengths before forming a hypothesis.

### In a Legado login screen the field label is the join key, not display text
- **Discovery**: Translating `loginUi` names alone silently broke nothing and proved nothing. The fork matches the
  login form by **exact label string**, so the same text lives in three places: `loginUi[i].name`, the
  `r["<label>"]` reads inside `loginUrl`, and the `so["<label>"]` write in `ruleBookInfo.init` that prefills the
  form. Mismatch one side and the app does not error - it just renders an empty form, or a button that reads nothing.
- **Fix**: Before installing any login-screen edit, extract the three label sets and compare them: require
  `set(loginUi text/password) == set(r[...])` (measured 5/5 on the shipped file) and
  `set(so[...]) subset of set(loginUi)` (here `init` touches only the book-id label). Only `button` items are free to
  be reworded. `experience.md` §30, `legado/books/README.md`.

### The bridge name quirk is Chinese-specific - Vietnamese diacritics survive `POST /saveBookSource`
- **Discovery**: An earlier round concluded that `saveBookSource` rewrites `bookSourceName` to the domain-derived
  label, and recorded a Chinese name as lost. This round sent `Alicesw - Ái Lệ Thư Ốc` (accented Vietnamese) and read
  it back unchanged, with `bookSourceGroup` `Tu che` also intact. The sanitiser triggers on Han characters, not on
  non-ASCII in general.
- **Fix**: When mirroring a device source, write the name exactly as the database holds it; if it is Vietnamese,
  keep the diacritics instead of flattening to ASCII. Re-test a documented "fork rule" whenever a new alphabet comes
  into play - a limitation measured on one script is not measured on all scripts.

### Bulk text replacement inside a source JSON needs a fail-loud literal table
- **Discovery**: A 14 KB `loginUrl` plus 31 explore strings plus 25 login items is far too much to translate with
  blind regex; every one of those approaches leaves stragglers that still parse and still pass `node --check`. The
  working method was a table of `(old literal, new literal, expected count)` per field, aborting on any count
  mismatch, which caught six missed strings on the first run. Two traps inside it: fields that are dicts or lists must
  have their search literals escaped through the same JSON serializer (quotes arrive as `\"`), and a regex written in
  a non-raw Python string turns a `\1` backreference into chr(1), so the pattern matches nothing while the script
  reports success.
- **Fix**: For icon removal specifically, operate per string literal rather than per file, and left-trim only literals
  that actually started with an icon - trimming everything glues concatenated pieces together
  (`"Current source:" + url` becoming `Current source:www...`).

### Some translated surfaces are search keywords in disguise
- **Discovery**: Explore chip titles translate safely because their URL carries `category_id` or a block id. Story
  card `kind` chips do not: tapping one sends the chip's own text as a search query, and Vietnamese queries return
  zero results on this site. Same class of trap as `#tag` suffixes in §28.
- **Fix**: Before translating any string that renders in the app, ask whether the app sends that string back to the
  API. If yes, add a display-only lookup table (here `ASW_vi` in `jsLib`, 43 entries, Chinese keys to Vietnamese
  values, zero Chinese values) and leave the query text untouched.

## 2026-12-08
### A user's "the source in my app" is a database row, not a repository file
- **Discovery**: Work on `sangtacviet` was built on `legado/books/sang-tac-viet.json` and only failed at install time:
  `GET /getBookSource?url=https://sangtacviet.com` answered `isSuccess:false`, and the phone was actually running a
  different build of the same site under `bookSourceUrl` `http://14.225.254.182`. Field-by-field diff showed 15 of 25
  keys different, including every rule block, `exploreUrl` and `loginUi`. This was the second time the same trap fired
  in this lane, and this time the whole feature plus its documentation had to be rewritten on the correct base.
- **Fix**: Before touching a source the user is actively reading, list the database over the bridge, pick the real
  `bookSourceUrl`, dump that row, and print the count of divergent fields into the documentation. If the count is
  large, say so in the README instead of letting the next reader assume the file is canonical.

### An old-timer PHP site blocks form login with a captcha checked before the password
- **Discovery**: The `sangtacviet` login endpoint (`POST /index.php`, body `ajax=login&ngmar=lgin&username=..&psw=..`)
  answers the literal string `captcha` for a wrong password and for a correct one alike, so there is no way to tell from
  the response whether the credentials were valid. Reading `loginstv()` in the homepage confirmed it: three branches
  (`success`, `captcha`, an error string), with the captcha branch firing first and the token then verified through
  `ajax=verifycaptcha` after `ui.captcha.open(...)`. Measured on the phone over the user's own network with the
  credentials they typed into the new form: `POSTCODE=200`, `POSTBODY=captcha`. The sandbox reached the same result on
  both domains, so this is the site's rule, not a network artefact.
- **Fix**: Measure the gate before building the screen, and ask when the answer is a captcha. A form written for a
  gated site captures credentials the app can never use, so the shipped screen has no account or password field at
  all: "Mo web de dang nhap" on a full row (`java.startBrowser` on the site itself), "Kiem tra dang nhap" to re-read
  the profile page, "Dang xuat" to call the site's own logout. The direct POST attempt is only worth keeping when it
  is not the user's only way in. Never leave the user staring at a silent failure, and never claim a login succeeded
  because the HTTP call returned 200.

### Rhino keeps concatenated strings as `ConsString`, which kills `java.post` header maps
- **Discovery**: Passing a plain JS object as the header argument of `java.post(url, body, header)` threw
  `org.mozilla.javascript.ConsString cannot be cast to java.lang.String` - the value that blew up was a concatenation
  (`B + '/'`), while a literal string in the same map was accepted. A second, unrelated trap in the same session: a
  `bookList`/`chapterList` `@js:` that returned `JSON.stringify([...])` produced
  `java.lang.String cannot be cast to java.util.List`, the same failure already documented for `chapterList`.
- **Fix**: Build header maps as `new Packages.java.util.HashMap()` and wrap every value in `String()`. Any `@js:` rule
  that must yield a list has to return a real `Packages.java.util.ArrayList`, never a JSON string.

### Probe engine bindings with `typeof` on the device before trusting another source's code
- **Discovery**: The new `loginUrl` called `java.clearCookie()` and `java.refreshExplore()` because the `alicesw` and
  `ocua-vu` sources call them. A `typeof` sweep on the phone showed this fork exposes `ajax, get, post, put, getCookie,
  log, toast, longToast, notify, readFile, startBrowser, getVerificationCode` on `java` and none of the others; on
  `source` it exposes `getLoginInfoMap, getLoginInfo, putLoginInfo, removeLoginInfo, removeLoginHeader, putLoginHeader,
  getVariable, getBookSourceUrl`. Those calls survived only because they were inside `try/catch`, so a promised
  "cookie cleared" message was a lie.
- **Fix**: Enumerate the bindings once per fork version and keep the inventory in `references/03`. Where a capability is
  missing, write the toast to describe what actually happened instead of what the rule tried to do.

### A status chip needs an empty URL, and profile text must be cut back to the last tag
- **Discovery**: Explore offers no "section header" concept, so a header row has to be a real tab. A tab with
  `url: ""` renders, occupies a full row via `layout_flexBasisPercent: 1` plus `layout_wrapBefore: true`, and loads
  nothing when tapped. Parsing the profile page had its own trap: taking the text between the `user-culti-speed`
  marker and the next `<`-less boundary leaked markup into the chip (`... Hien Thanh Nhi Trong <span class="`), and the
  nickname came back mixed with legacy HTML entities (`&atilde;`, `&#7865;`) that a UTF-8-only decoder leaves broken.
- **Fix**: For markup-adjacent text extraction, `lastIndexOf("<", cut)` after the `indexOf(marker)` and reject any
  segment still containing `<`. Decode HTML entities through both a Latin-1 name table and numeric forms, decimal and
  hex. Public profile pages of any signed-in user make a fine test fixture for a logged-in layout, so no account is
  needed to build a login-state UI.

### Logging a user out when the fork has no cookie-clearing binding
- **Discovery**: `source.removeLoginInfo()` empties the login form but does not end the session - Legado keeps the
  cookie jar per source (`enabledCookieJar`), and this fork exposes no `java.clearCookie`, so every cookie-driven
  feature (the Explore status chips here) kept reporting "signed in" after the user pressed "Xoac phien". The site
  itself turned out to have the missing piece: `POST /index.php` with body `ajax=logout` answers the literal
  `success`, and the profile page then loses its `id="dsname"` marker. Found by trying the obvious param names from
  the sandbox rather than by reading the site, since no logout string appears anywhere in the homepage or `ui.js`.
- **Fix**: When a source needs a logout, look for the site's own logout endpoint and call it through `java.post` so
  the app's cookie jar carries the session, and only then clear stored credentials. Also make display rules depend
  on the parsed page state rather than on stored fields, so a chip cannot claim a session that no longer exists.

### A login status row in Explore has to be silent about what it cannot read
- **Discovery**: The first build emitted a fallback chip ("Da dang nhap (khong doc duoc canh gioi)") whenever the
  realm line was missing, which the user read as a bug: the realm chip must simply not exist when there is no
  session, and must stay quiet when the realm cannot be parsed. Long explanatory chip titles were also rejected -
  the logged-out row is the first thing seen when the tab opens, so it has to read as one short phrase.
- **Fix**: Put every secondary chip inside the signed-in branch, guard them with the parsed value being non-empty,
  and keep the primary chip title short ("Chua dang nhap"). The fallback branch is the same chip: if the page cannot
  be fetched, cannot be parsed, or comes back empty, the honest statement is "not signed in", not "unknown". Detailed
  explanations belong in the login screen toasts, not in tab titles.

### `java.post` hands back a Response object, so string comparisons against its body never fire
- **Discovery**: the logout button called the site's `ajax=logout` correctly and still reported failure. The helper
  did `String(java.post(url, body, header))`, which yields `[object Object]` - this fork's `java.post` returns the
  HTTP response object (`statusCode()`, `body()`), while `java.ajax` and `java.get` return strings, so the rule that
  worked for every fetch silently did not work for the one call that needed a status code. Same class of trap as the
  `ConsString` header bug: the engine bindings are not interchangeable. (Corrected 09-12: the split is not
  post-versus-get, it is **argument count** - see the `java.get` entry below.)
- **Fix**: One `POST()` helper per source that returns `{code, txt}` built from `.statusCode()` and `.body()`, each in
  its own `try/catch` (`code 0` meaning the call threw), and compare `txt` after trimming. Probe the return type with
  `typeof` / `String()` on the device before writing the branch that depends on it.

### A login-screen setting belongs in loginInfoMap - java.put dies with the analysis
- **Discovery**: `sangtacviet` had two buttons that wrote the reading language through `java.put('stv_lang', …)`,
  and it looked fine because the same script run could read the value back. A device probe broke the illusion:
  `java.get('http://14.225.254.182/user/0/')` returns `''`, so the one-argument `java.get` is **not** HTTP, it is a
  key-value slot - and a slot written inside a rule came back **empty on the next request**. Meanwhile
  `source.putLoginInfo` turned out to be fussy about its shape: two string arguments throw
  `InternalError: Can't find method …putLoginInfo(string,string)`, passing a `java.util.HashMap` "succeeds" and
  leaves the map **empty**, while `putLoginInfo(JSON.stringify(…))` works and survives reopening the app - at the
  price of **replacing the entire map** (`[server, user, psw]` became `[server, lang]`), and `getLoginInfoMap()`
  returns a copy so mutating it in place does nothing.
- **Fix**: Store user-chosen options in the login info map as one JSON object containing every key worth keeping,
  and treat `java.put`/`java.get` as per-analysis scratch only. When a screen needs both a setting and a teardown
  button, the teardown must capture `{server, lang}` before `removeLoginInfo()` and write them back after, or the
  logout silently resets the user's domain and language too.

### Two 50% flexbox children never share a row - the divider and the margins come out of the same 100%
- **Discovery**: The login screen was written with `"style":{"layout_flexGrow":1,"layout_flexBasisPercent":0.5}` on
  the "Kiểm tra đăng nhập" and "Đăng xuất" buttons - "half a row each", which is what the user asked for.
  On the phone they stayed stacked, so the assumption "the style block is ignored" was worth testing - and it was
  wrong in an instructive way. The app does apply it (`FlexChildStyle.apply(view)` writes `flexGrow`, `flexShrink`,
  `alignSelf`, `flexBasisPercent`, `isWrapBefore` into `FlexboxLayout.LayoutParams`), but the container declares
  `flexDirection=row`, `flexWrap=wrap`, `padding=3dp` and `showDivider=middle` with an 8 dp divider drawable, while
  every button item carries `layout_margin=3dp`. A wrapping flexbox breaks the line on **hypothetical main size**
  (basis plus margins) before grow or shrink ever runs, so 0.5 + 0.5 plus 12 dp of margin plus 8 dp of divider is
  over budget by construction and the second item is always wrapped to a line of its own.
- **Fix**: For two items that should share a line, omit the percent basis entirely and keep `layout_flexGrow: 1` -
  the line then packs from intrinsic widths, the free space is divided, and a larger system font does not force
  ellipsis the way a fixed 50% would. Reserve `layout_flexBasisPercent: 1` + `layout_wrapBefore: true` for items
  that are supposed to own a row; a lone over-wide item shrinks cleanly because `flexShrink` defaults to 1. The
  general form of the rule: when a percentage layout sits inside a container with chrome, count the chrome before
  spending the percentage.
- **Cost worth naming**: the debug bridge returns books, chapters and rule logs - never pixels. A layout change can
  be argued from the app's layout code and measured in dp on paper, but it is only closed when the user says the
  screen looks right, so the report has to say which of the two it is.

### A language setting the app stores in a cookie jar cannot be undone by a rule - split the source instead
- **Discovery**: The user's complaint was "I choose Vietnamese and it still shows Chinese". The obvious suspect was the
  dropdown, and it was guilty - but only of the shallow part. `ruleContent` resolved the language in the order
  `source.getVariable()` then `loginInfoMap['lang']` then `java.get('stv_lang')`, so one stale value anywhere beat the
  control the user had just touched. Deleting that precedence still left a source that flipped back to Chinese, because
  the site remembers the mode in the `transmode=chinese` cookie and Legado's cookie jar is keyed **by host**, not by
  source. Three ways to clear it were measured on the phone and all three fail: `java.clearCookie` is not in the
  binding list at all; `document.cookie='transmode=;max-age=0'` executed through `java.evalWebView` left
  `java.getCookie(host)` unchanged (the WebView held `PHPSESSID` and `_ac` but never `transmode`, proof that the two
  stores are separate); and an explicit `Cookie: ... transmode=;` header loses because the app appends jar cookies
  **after** the header, so the jar copy wins. CJK share stayed 79% through both attempts.
- **Fix**: Give each behaviour its own host-or-URL identity. Adding a path segment (`http://14.225.254.182/zh`) is
  enough for the app to create a separate database row with its own `loginInfoMap`, so two sources can hard-code two
  fixed modes and the user picks by choosing a row. Everything in the rule that tried to be clever about language -
  `variableComment`, the `lang` key, the `select` - was deleted instead of left as dead weight, and every rule URL in
  the second source became absolute because a relative URL would resolve against the wrong row.
- **Secondary lesson**: the Vietnamese mirror needs a fallback, not an error. Ranking candidate bases by measured CJK
  ratio, blacklisting hosts above 20% for the remainder of the request, and keeping the least-Chinese body means a
  book that has never been translated still opens (in Chinese, visibly, in the `cjk=` log field) instead of failing
  with a thrown message.
- **Process lesson**: before fixing a UI control, measure **which channel actually wins**. The dropdown looked like the
  bug and was a contributor; the storage key that no UI can reach was the cause. When a site persists state in a cookie
  the app refuses to expose for deletion, the answer is a different host or a different source, not a better widget.

### A rule must not open a window the user did not ask for

- **Symptom**: Tapping the default "Login" button on the sangtacviet source always landed the user on a
  "Xác thực hệ thống" screen they described as impossible to turn off, even though they were not trying to log in -
  they were trying to read.
- **Cause**: The button runs `login()`, which called `STV_check(true)`; the "no session yet" branch of that helper
  called `java.startBrowser`, so a status check silently became a navigation. The site then served its own
  Cloudflare Turnstile widget on page load (`ui.captcha.open("login","cloudflare")`), and an in-app WebView makes
  that wall harder, not easier.
- **Fix**: Default to reporting, not navigating. `login()` now runs `STV_check(false)`; opening the site is a
  separate, explicit button. The "not logged in" toast says the account is optional for reading.
- **Secondary lesson**: when a browser-free login would be nicer, measure the server before writing the JS. Here the
  form POST to `index.php` returns exactly the string `captcha` for a well-formed request, so a headless login is
  blocked by the site's own policy, not by a missing rule; the only legitimate paths are the user solving the widget
  or not logging in at all. Never script the verification step.
- **Process lesson**: an optional feature must not stand in front of the primary one. Login gates paid chapters,
  reading does not need it - so the entry point that both share has to default to the non-blocking behaviour.

### A 400 from the sandbox is not a 400 from the device

- **Symptom**: Calling `POST https://hongguoduanju.com/api/video/protected/play-info` and `.../fallback-play-info`
  from the sandbox returned 400 with `{"error":"protected_playback_unavailable"}` (42 B) and
  `{"error":"public_fallback_unavailable"}` (39 B). Read in isolation that looks like the site had closed the public
  door, which contradicted the source working in the app.
- **Cause**: Those endpoints bind to the session that lives in the app cookie jar. The same request issued by the rule
  through `java.post`, on the phone, returns 200 with a full episode URL. An environment without the session is not a
  witness for the environment that has it.
- **Fix**: Any "endpoint is dead" claim has to be re-measured through the device bridge before it reaches the docs.
  Here the bridge result reversed the conclusion: `fallback-play-info` is the *primary* branch and returns a real
  MP4 of the whole episode (`content-length` 18536692, `accept-ranges bytes`), so the rule order became
  `fallback-play-info` -> `legacy_play_info.main_url` -> `play_info.main_url` -> public ladder.
- **Secondary lesson**: a URL that plays is not automatically the right URL. `/video/public/<item_id>/360p.mp4` is
  reachable by anyone and answers `206 video/mp4`, but parsing the `mvhd` box gives `timescale 1000`, `duration 10000`
  = exactly 10.0 s while `publicVideoSeo.durationSeconds` for the same episode is 248.756. It is a trailer. Verify a
  media candidate by duration/size, not by status code, and put it last with a visible warning.
- **Process lesson**: never measure a download by the length of a string the app hands back. `java.get` truncates the
  body around 2001150 bytes, so a 18 MB file looks like a 2 MB one; read `content-length` from the response headers
  instead. Related probe facts worth keeping: `java.get(url, headers)` works with both an object literal and a
  `HashMap`, `java.get(url)` with one argument returns a plain string and has no `statusCode`, and `java.ajax(url)`
  downloads the entire body, so it is the wrong tool for a probe.

## 2026-12-09
### java.get changes its return type with the argument count, and the one-argument form never reaches the network
- **Discovery**: The repo carried two contradictory claims about `java.get` - `legado/skill/references/03-fields.md`
  said it returns a string, while `experience.md` and `references/06-device-bridge.md` said it returns Jsoup's
  `Connection.Response`. A throwaway probe source (`bookSourceUrl https://probe-jget.invalid`, `header` left empty,
  one `@js:` block in `ruleSearch.bookList` running twelve calls against httpbin) settled it on the device:
  `java.get(url)` returns a Java `String` of length **0** after **2 ms** and **does not throw even for a 404 URL**,
  because it reads the per-analysis scratch slot - it is not HTTP at all. `java.get(url, headers)` returns
  `org.jsoup.helper.HttpConnection$Response` (measured `statusCode()` 200, body 335 and 393 chars, 343-695 ms) and
  accepts **both** a JS object literal and a `java.util.HashMap`; `java.get(url, headers, ms)` exists and the third
  argument is a timeout ceiling, though the call died at about **half** the value passed (1200 -> `SocketTimeoutException`
  at 604 ms, 300 -> at 155 ms). `java.get(url, boolean)` and `java.get(url, string)` do not exist: the engine answers
  `InternalError: Can't find method io.legado.app.model.analyzeRule.AnalyzeRule.get(...)`, which also proves the
  receiver is `AnalyzeRule`, not `JsExtensions` as the older note claimed.
- **Second finding**: an error response is not reachable as data. A 404 raised `org.jsoup.HttpStatusException` at the
  call site, so `statusCode()` can never observe a non-2xx status; the code has to be parsed out of the exception
  text. Reflection cannot help - `java.getClass()` returns `null` inside `@js:`, so the only cheap way to test whether
  a signature exists is to call it and read the class name in the error.
- **Fix**: Both references now state the rule as "argument count decides the type". Consequences written into
  `experience.md` §34: never use `java.get(url)` to probe a site (it always looks like "the site returned an empty
  page" and nothing errors), wrap non-2xx handling in `try/catch`, double whatever timeout is passed as the third
  argument, and read cookies with `r.cookie(name)` since `r.cookies` is `undefined`.
- **Process lesson**: a probe that writes to the user's database has to be measured in and out. The source list was
  dumped before (17 rows / 764150 B), after `POST /saveBookSource` (18 / 769414 B) and after
  `POST /deleteBookSources` (17 / 764150 B - byte-identical to the baseline). The delete body must be the **full
  object array** re-fetched from `GET /getBookSource?url=...`; a hand-made short object is not what that endpoint
  expects.
## 2026-12-11
### Three silent failures that only a real device exposes when a source is built against a Next.js JSON API
- **First finding**: inside `@js:` a value that came from a JSON array is a **Java List**, not a string. Device log
  for `ruleExplore.kind` read `K=[[ongoing]] t=object` while `intro` on the *same* item and same rule shape read
  `C=[/anh-bia/...] t=string`. Any string comparison against it is false forever, so the genre chip on every
  explore card was empty with no error anywhere. Fix pattern: `if (result && typeof result.size === 'function')
  v = String(result.get(0));` before using it.
- **Second finding**: a fall-through chain wrapped in `try/catch` can die completely silently. `curl` of the convert
  edition returned 12 392 clean characters, the app returned nothing. The header object built with `+` produced
  Rhino `ConsString` values, `java.get(url, headers)` threw `ClassCastException` when filling Jsoup's
  `Map<String,String>`, and the `catch` swallowed it - the visible symptom was "empty content", which we first
  blamed on the anti-bot gate. Fixes: wrap **every** header value in `String()`, and `java.log('catch ' +
  String(e))` inside every `catch`. This also re-confirmed §34: `java.get(u, headers)` returns a Jsoup
  `Connection.Response` (needs `.body()`), `java.get(u)` one-arg returns an empty string.
- **Third finding**: SSR list pages that ignore `?page` are invisible to an offline harness whose fixture is page 1.
  Measured: `/danh-sach/*` and `/the-loai/*` returned the identical `bookUrl` set for page 1 and page 2, while
  `/api/lists/truyen-hot?page=1&size=2` starts with "Tu Bao Tien Bon" and page 2 starts with "Hon Don Thien De
  Quyet". Tab byte-count is not evidence of pagination; a diff of two pages is.
- **Small but real**: the site prints the chapter count with a thousands separator (`2,454`), and the app renders
  that as **two** chips, "2" and "454". One `##,##` filter (three segments, see §16) fixed it; verified on two
  books (2454 and 2153, both matching the real table of contents length).
- **Process lesson**: the rule "a source is untested until five milestones are measured on the device" paid for
  itself again. Every one of the three bugs above survived two offline harnesses (43 Node assertions, 29 Python
  assertions) and only showed up on the phone bridge.
## 2026-12-12
### Loopback HTTP source: the host app's lifecycle, flaky 500s, and how to give it an Explore tab

- **Symptom**: one rule set, one port, three different failures in the same session against
  `127.0.0.1:18921` - `ConnectException` after 3-12 ms, then `SocketTimeoutException`, then plain 200.
- **Cause**: Android freezes the peer app's process when it goes to background. The listening socket stays open (so
  no refused) but stops accepting (so no bytes): timeout fired at 4 520 ms of a 9 000 ms budget and at 20 047 ms of a
  40 000 ms budget. A dead control port (`18999`) still refused in 3-12 ms throughout, which rules out a client-side
  block.
- **Resolution**: document "app must be in foreground" in `bookSourceComment`, and do **not** set `checkKeyWord` -
  the auto-check keyword would have to be Chinese and would mark the source dead whenever the peer app is backgrounded.
- **Second finding**: `@js:` does not receive a JSON item as a string. `JSON.parse(String(result))` fails inside a
  `try/catch` and Legado silently falls back to `baseUrl`, which produced one empty book. The fix is to chain rules
  instead of coercing: `book_id@js:'http://127.0.0.1:18921/api/v1/books/' + String(result)`.
- **Third finding**: Legado fetches `chapterUrl` **before** running `ruleContent`, and `RuleContent` has no retry
  field, so an upstream flaky **HTTP 500 (~16% of calls, same id 8 times -> 6 OK / 2 errors)** kills the read before
  any rule runs. Workaround actually shipped: make `chapterUrl` a stub that always answers 200
  (`/health?cid=<item_id>`, 27 bytes, still 200 with `?cid=` or `#cid=` appended) and let `ruleContent` call the real
  endpoint up to 5 times, which drops the failure rate to ~0.03%.
- **Explore without an explore route**: the peer app exposes no category or ranking endpoint. Its feed route costs
  296 179-702 352 chars per page and carries no `next_offset` at the `data` level, so Explore was built as **24
  keyword tabs reusing the search route** (`offset={{ (page - 1) * 10 }}`, ~16 KB per tab, verified non-overlapping
  pages) plus 3 divider rows. Chinese keywords live in the URL percent-encoded so the repo's CJK ban is satisfied -
  the source file is still 0 bytes above ASCII.
- **Counter-intuitive check**: `POST /saveBookSource` keeps Vietnamese diacritics in all 27 Explore tab labels,
  while the same endpoint replaced the Chinese `bookSourceName` of `twkan` with a domain-derived label. Diacritics in
  tab names are safe; CJK is not.
- **Process lesson**: the "five milestones on the device or it is untested" rule caught three things no offline
  harness could see (background freeze, flaky 500, `@js:` object coercion). The offline harnesses were also the only
  reason the diacritic fix and the 27-entry array shape stayed verifiable: Node 36/36, Python 46/46, and both must
  run before the file is pushed to the phone.
### Follow-up 12-12: the "no route" conclusion was a bad probe, and relatedBooks only accepts a static array

- **Wrong conclusion, measured**: the earlier note said the peer app exposes no category endpoint. It does -
  `GET /api/v1/category`, **83 708 B**, `data.down_category` with **194** categories plus `rule.dim` group metadata.
  The guess that produced it was probing leaf paths (`rank`, `categories`, `books/category` -> **404**) instead of
  enumerating the router under its known `/api/v1/` prefix. Lesson: a negative from a handful of guessed URLs is not
  a finding.
- **`relatedBooks` is Gson-parsed as an array**: a string (plain, percent-encoded, or JS-produced) always fails with
  `Gson JsonSyntaxException` / `Expected BEGIN_ARRAY but was STRING at line 1 column 1 path $`; probes ns27 and ns28
  confirmed both string and object forms. Only a literal JSON array of module objects works, so per-module
  personalisation has to live inside `{{ }}` in each module's `url`.
- **Bindings available inside a module URL**: `book` is the real object (`book.kind`, `book.author` resolve and
  produce 10 books), `page` is a number (offset resolves correctly), `baseUrl` is **`bookSourceUrl`** - proved by
  `java.get(baseUrl)`, which fetched `http://127.0.0.1:18921?probe=ns31` and got jsoup **404** - and `result` is
  **null**, `src` undefined. So the detail body cannot be read from `relatedBooks`.
- **Rule short-circuit**: `$.data.tags || $.data.category && @js:` never runs the JS, because `&&` binds tighter than
  `||` and the whole expression is truthy as soon as `tags` exists. Rewrote `kind` as a single pure `@js:` block over
  the detail body - also removes ~18 KB of fetch per book.
- **Device DB is what debug reads**: the debug bridge evaluates the source stored on the phone, so measuring a new
  rule without `--save` measures the old file. Several "still broken" readings in this session were exactly that.
- **Choosing how many modules by measuring, not guessing**: the tag histogram over 24 detail payloads was
  **1:5, 2:7, 3:3, 4:4, 5:4, 6:1**, so a 4th "second tag" module would be empty for half the catalogue. Shipped
  **3** modules; added a `/[ 0-9]/` guard so a Vietnamese label can never be sent as a Chinese search query - an
  empty module is better than a garbage one.
- **Probe cleanup**: **17** `PROBE-DELETE` sources had to be removed with `POST /deleteBookSources` (full object
  array, not ids) - leftover probe rows were the real cause of the `relatedBooks` errors still visible in old logs.
