# 09 — Kho nguồn Legado: **20** book source + **2** RSS source (đo thật 05-12-2026, thêm nguồn audio 06-12)

Kho nằm ở lane `legado/` của repo này (`legado/books/` + `legado/rss/`), được **dựng lại toàn bộ** ngày 05-12-2026
lấy từ bản gốc đã kiểm chứng trên điện thoại trong repo `hongtrantiende/novela-md3`, thư mục `.qoder/sources/`.
Bản trước đợt dọn là **10** book source (286 789 B) và **2** RSS source (3 file JSON, 11 299 B), đã xoá ở commit
`622936d`; khôi phục bằng `git checkout backup/pre-cleanup-20261205 -- legado/books legado/rss`.

Số đo của lane sau khi dựng lại (`os.walk`, không tính `README.md`):

| Đường dẫn | File | Byte |
|---|---:|---:|
| `legado/books/*.json` | **20** | **312 627** |
| `legado/rss/` (2 nguồn + `sources.json`) | **3** | **38 125** |
| `sources.json` (aggregate root, sinh bằng `catalog.py build`) | 1 | **320 477** |

Đo trong nội dung JSON: **935** tab khám phá, **678** chỗ `{{page}}`, **183** khối `@js:`; **18/20** nguồn đặt
`exploreUrl` dạng mảng JSON (khuôn tab linh hoạt), chỉ `damconuong` và `wikicv` dùng khuôn chuỗi `Tên::URL`.

| File | `bookSourceName` | Domain | tab | order | ghi chú quy trình |
|---|---|---|---:|---:|---|
| `ocua-vu.json` | Nhanhocuaduongvu | nhanhocuaduongvu.pages.dev | 20 | -10 | nhiều `@js:` nhất (**29**), nguồn chữ Hán→Việt có bộ từ điển tên |
| `sang-tac-viet.json` | Sangtacviet | sangtacviet.com | 66 | -1 | nội dung qua `java.evalWebView` (`references/04` lớp 7), `lastUpdateTime` = 0 |
| `sto9.json` | Sto9 | sto9.com | 20 | 0 | Cloudflare, 4 lỗi chỉ máy thật lộ (`references/08`) |
| `talebed.json` | Talebed | www.talebed.com | 37 | 0 | tab không phân trang (`experience.md` §15), 26 khối `@js:` |
| `topxx.json` | Topxx | topxx.vip | 28 | 0 | nhóm `Video 18+` |
| `truyenfull.json` | Truyenfull | truyenfull.live | 60 | 0 | bìa mờ → fan-out + memo (`experience.md` §11) |
| `webtruyenchu.json` | Webtruyenchu | webtruyenchu.com | 25 | 0 | Next.js, gọi API JSON sau SSR (`experience.md` §12) |
| `wikicv.json` | Wikicv | wikicv.org | 3 | 0 | khuôn chuỗi `Tên::URL`, **0** khối `@js:` — nguồn đơn giản nhất |
| `xtruyen.json` | Xtruyen | xtruyen.vn | 50 | 0 | `checkKeyWord` = "Thần Đạo Đan Tôn" |
| `docln.json` | Docln | **docln.sbs** | 61 | 3 | đổi domain vì bắt tay TLS chết (`docs/legado/books.md`), decode `xor_shuffle` |
| `manga18fx.json` | Manga18fx | manga18fx.com | 29 | 3 | đi qua `img01` + header `Host` để vòng qua chặn SNI |
| `damconuong.json` | Damconuong | damconuong.help | **207** | 10 | nhiều tab nhất, `exploreUrl` nối bằng `&&` |
| `alicesw.json` | Alicesw | www.alicesw.tw | 38 | 15 | API JSON `/api/v1/books?page={{page}}` |
| `feixingwen.json` | Feixingwen | feixingwen.com | 15 | **96** | chuẩn nhất hiện nay: 3 lớp chống thu thập, 2 template, đo đủ 5/5 target |
| `macthu.json` | Macthu | macthu.fun | 40 | **97** | SSR thuần, hai bẫy cú pháp rule |
| `lcread.json` | Lcread | lcread.com | 39 | **98** | GBK + JSONP `?dowhat=query` |
| `nmkl.json` | Nmkl | nmkl.site | 10 | **99** | WordPress, cố ý không đặt `tocUrl` |
| `hentaiz.json` | Hentaiz | hentaiz.bot | 74 | — | còn nợ: sửa `@css:` lặp sau `||` |
| `hentaivietsub.json` | Hentaivietsub | hentaivietsub.com | 74 | — | còn nợ: sửa `@css:` lặp sau `||` |
| `metruyenaudio.json` | Metruyenaudio | metruyenaudio.online | 39 | **100** | **`bookSourceType: 1`** (audio) đầu tiên; Search qua `/api/search` (robots `Disallow: /api/`), còn lại đọc payload Next.js; `ruleContent.content` trả URL `/api/audio/<id>`; badge VIP tính theo `freeAt <= now` (site mở 1 chương/ngày), không theo `coinPrice` |

Hai `RssSource` (`legado/rss/`):

| File | `sourceName` | tab/sort | bytes | ghi chú |
|---|---|---:|---:|---|
| `manga18fx-rss.json` | Manga18fx (RSS) | **27** (`sortUrl`) | 10 875 | `ruleContent` **để trống** để mở WebView, nút "+ Thêm vào kệ" trong `preloadJs` |
| `sang-tac-viet-rss.json` | Sáng Tác Việt (RSS) | **33** (`sortUrl`) | 8 073 | endpoint HTML `/io/searchtp/searchBooks`, `p={{page}}` |

**Luật validate mới (đợt dựng lại 05-12):** `ruleDescription` bắt buộc rỗng, còn `ruleContent` được phép **rỗng có chủ
đích** — để trống thì app mở bài bằng WebView của chính nguồn RSS, nơi `preloadJs` gắn nút thêm vào kệ; nếu có nội
dung thì phải bắt đầu bằng `@js:`. Xem `scripts/catalog.py` `validate_rss()`.

**Quy ước đặt tên (đã chốt, đừng bàn lại):** `bookSourceName` = nhãn chính của domain, viết hoa chữ cái đầu, giữ phần
còn lại; thương hiệu thật (kể cả chữ Hán) nằm trong `bookSourceComment`, không nằm ở tên.

**Nguồn audio (06-12):** `metruyenaudio` chứng minh khuôn cho `bookSourceType: 1` — khác nguồn chữ ở đúng
một chỗ: `ruleContent.content` phải trả URL media tuyệt đối (fork `AudioPlay.kt:190-197` dùng chính giá trị đó
làm link phát), không trả văn bản. Chi tiết bẫy: `legado/skill/experience.md` §24.
