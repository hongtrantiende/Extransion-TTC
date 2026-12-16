# RSS source Legado

Repo này hiện có **2** RSS source, đặt trong `legado/rss/` (số đo 05-12-2026: `manga18fx-rss.json`
10 875 B với **27** dòng `sortUrl`, `sang-tac-viet-rss.json` 8 073 B với **33** dòng, aggregate
`sources.json` 19 177 B gồm **2** phần tử). Hợp đồng file và lý do `ruleContent` được phép rỗng:
`legado/rss/README.md`.

## Vị trí và cách import

```text
legado/rss/manga18fx-rss.json        nguon Manga18fx (RSS)
legado/rss/sang-tac-viet-rss.json    nguon Sang Tac Viet (RSS)
legado/rss/sources.json              aggregate 2 source
```

Import tất cả:

```text
legado://import/rssSource?src=https%3A%2F%2Fraw.githubusercontent.com%2Fhongtrantiende%2FExtransion-TTC%2Fmain%2Flegado%2Frss%2Fsources.json
```

## Manga18fx (RSS)

- `sourceUrl`: `https://img01.manga18fx.com` — **không** phải `manga18fx.com`, vì nhà mạng Việt đóng TCP khi
  ClientHello mang SNI `manga18fx.com`; `img01` cùng IP Cloudflare nhưng không bị chặn.
- `header`: JSON **string**, nhét `"Host": "manga18fx.com"` để site vẫn nhận đúng nội dung.
- `ruleArticles`: `@CSS:div.page-item` (**24** card/trang).
- `sortUrl`: **27** dòng (`Mới nhất::…/page/{{page}}`, `Hot::…/hot-manga?page={{page}}`, `Manhwa raw`,
  `Manhwa (Hàn)`, `Manhua (Trung)`, `Không che`, rồi các thể loại `/manga-genre/<slug>/{{page}}`).
- `ruleNextPage`: `PAGE`; `articleStyle`: **2** (lưới 2 cột, ảnh tỉ lệ 3:4 — hợp bìa webtoon); `type`: **1** (Image).
- `ruleTitle` là `@js:` vì site có card thiếu dữ liệu: đo tab Manhua có `/manga/spare-me-great-lord` mà
  `h3.tt a` rỗng cả text lẫn `title`/`alt` → `RssParserByRule.kt:127` bỏ mọi item title rỗng, chỉ cần rule CSS thuần là
  âm thầm mất truyện. Rule thử lần lượt: text `h3.tt a` → `title` của link bìa → viết hoa từ trong slug.
- `ruleImage` đổi host kết nối về `img01` rồi gắn `,{"headers":{"Host":"<host goc>"}}`; Coil đi qua
  `CoverInterceptor` → `AnalyzeUrl(data, source)` nên đuôi này được parse.
- `ruleDescription`: `""`; `ruleContent`: `""` → mở trang gốc trong WebView, `preloadJs` gắn nút
  "+ Thêm vào kệ" gọi `java.addBook(url)` với URL **không** có gạch chéo cuối (có dấu `/` là site 302 về domain trần
  bị chặn SNI, request treo tới hết timeout 60 s).
- Bẫy page: gọi vượt số trang thật vẫn trả `200` + 15–17 card, nên cuộn vô hạn không tự dừng; lượt gọi đầu tiên của
  một tab thỉnh thoảng trả `200` nhưng body chỉ 3 752 B và **0** card — phải thử lại với URL phá cache trước khi kết luận.

## Sáng Tác Việt (RSS)

- `sourceUrl`: `http://14.225.254.182` — đặt **cố ý** đúng bằng `bookSourceUrl` của nguồn truyện trong máy, để
  `/truyen/...` tương đối resolve cùng host và `AddToBookshelfDialog` khớp nguồn theo
  `BookSourceDao.getBookSourceAddBook(baseUrl)`; nhờ vậy nút "+ Thêm vào kệ" đẩy thẳng truyện sang trình đọc.
- Site **không có feed RSS thật**: `/feed`, `/rss`, `/rss.xml`, `/feed.xml`, `/news.xml` đều 404, chỉ có
  `/sitemap.xml`; danh sách do JavaScript nạp, và chính JS đó gọi `GET|POST /io/searchtp/searchBooks` —
  **48 item/trang**.
- `sortUrl`: **33** dòng (9 xếp hạng, 3 trạng thái, 3 dạng, 10 thể loại, 5 tag, 2 độ dài, 1 ẩn 18+);
  `searchUrl` cùng endpoint với `find={{key}}&p={{page}}`; `ruleArticles`: `@CSS:a.booksearch`;
  `ruleNextPage`: `PAGE`; `type`: **0**; `articleStyle`: **0**.
- Server **bỏ qua** tham số lạ chứ không báo lỗi (`type=scan`, `type=txt`, `sort` sai) — tab rỗng là do web, không phải rule.
- `rulePubDate` là `@js:` ghép *tác giả · N chương · Đọc N · tag* vì card chỉ có title/ảnh.
- Đã đo 30-11 bằng harness JVM (`jsoup-1.23.2` + `rhino-1.8.1`): **33/33** tab, mỗi tab 48 item; máy thật xác nhận
  `danh sách 48`, không exception.

## Rule syntax của RSS

Mặc định là **JSoup selector của Legado**, không phải CSS thuần:

```text
class.bm-card@tag.a.0@textNodes
class.last_chapter@tag.a.0@href
```

- `@` là bước tiếp theo; bước cuối thường là `text`, `textNodes`, `ownText`, `href`, `src`, `html`, `all`.
- CSS có dấu cách (`.bm-card-header a`) thường trả 0; chỉ dùng `@css:` khi thật cần.
- JSONPath: `$.` hoặc `@json:`. XPath: `//` hoặc `@XPath:`.
- `@js:` chạy Rhino **ES5** (`var`, `for`), binding: `src` (HTML thô), `result`, `baseUrl`, `rssArticle`, `source`,
  `cookie`, `cache`, `java`. Giá trị cuối của script là nội dung trả về.

## Bẫy `ruleDescription`

`ReadRssViewModel.kt:144-146` dùng `article.description` làm nội dung bài nếu nó **không rỗng** và không fetch trang
content. Vì vậy muốn mở bài thật thì `ruleDescription: ""` — hai nguồn hiện tại đều để trống, kể cả khi site có
description đẹp.

## API lưu source

- `POST /saveRssSources` **không upsert** theo `sourceUrl`. Muốn sửa source đã có: `POST /deleteRssSources` với mảng
  `{sourceUrl, sourceName}` trước, rồi save lại.
- Sau khi đổi rule, refresh danh sách RSS hoặc xoá/thêm lại, vì article cũ có thể giữ description cũ.

## Debug

`ws://<phone>:1123/rssSourceDebug`, payload là **object** (không phải array): `{"tag": "<sourceUrl>"}`.
Chỉ parse item đầu tiên; với `ruleDescription` rỗng, debug còn fetch trang content và in body; kết thúc `CLOSE 1000`.
Đây là smoke test item đầu, không phải test toàn source.

## Lỗi thường gặp

| Lỗi | Nguyên nhân |
|---|---|
| List rỗng | `sortUrl` sai, `ruleArticles` sai, site chặn UA, hoặc thiếu `Host` khi đi qua CDN thế chỗ |
| Mở bài trắng | `ruleDescription` không rỗng; `ruleContent` lỗi |
| Ảnh 1px | ảnh lazy, chưa bóc `data-src` hoặc JSON bodys |
| Rule JS không chạy | thiếu `@js:`; dùng ES6; schema site đổi |
| Mất truyện âm thầm | title rỗng (`RssParserByRule.kt:127`) — phải có nhánh `@js:` fallback |
| Sửa source không có tác dụng | API không upsert, cần delete trước |
| Debug chỉ trả item đầu | giới hạn của WS debug, không phải lỗi source |

## Bản cũ

`baomoi.json` (17 tab, `ruleContent` `@js:` parse `__NEXT_DATA__`) và `truyenqq.json` (7 tab, mỗi article là một
truyện link tới chapter mới nhất, smoke-test 2026-10-21: 42 item, 31 ảnh) đã bị xoá ngày 05-12 ở commit `622936d`
cùng đợt dọn repo. Còn nguyên trong `backup/pre-cleanup-20261205` (commit `5efb7b2d2`, tag
`backup-pre-cleanup-20261205`): `git checkout backup/pre-cleanup-20261205 -- legado/rss`. Lịch sử đầy đủ:
`../memory/semantic/legado-rss-sources.md`.
