# Book source Legado

## Trạng thái (đo 06-12-2026, sau khi thêm nguồn video đầu tiên tự dựng)

Lane `legado/` được dựng lại **toàn bộ** từ bản đã kiểm chứng trên điện thoại trong repo
`hongtrantiende/novela-md3` (thư mục `.qoder/sources/`). Số đo thật:

| Chỉ số | Số đo |
|---|---|
| Book source hợp lệ | **21** (`catalog.py validate` → `OK: 0 errors, 0 warning(s)`) |
| Byte JSON `legado/books/*.json` | **346 445 B** |
| Aggregate `sources.json` (root) | **354 516 B**, **21** phần tử |
| RSS source | **2** (+ aggregate 19 177 B) |
| Tab khám phá cộng dồn | **974** (đếm phần tử mảng `exploreUrl`; nguồn dùng chuỗi thì đếm mục tách theo dòng và `&&`) |
| Chỗ `{{page}}` trong `exploreUrl` | **694** |
| Khối `@js:` | **209** |
| Nguồn dùng `exploreUrl` mảng JSON | **19/21** |

Bảng chi tiết từng nguồn (domain, số tab, `customOrder`, cái bẫy của nó):
`legado/skill/references/09-source-inventory.md`.

## Vị trí

```text
legado/books/<slug>.json     source đang dùng (21 file)
legado/rss/<slug>.json       RSS source (2 file) + rss/sources.json
sources.json                 aggregate book source ở root repo
legado/books/skipped/        nguồn chờ, không đưa vào aggregate
```

## Danh sách theo nhóm

| Nhóm | Nguồn |
|---|---|
| `Tiếng Việt` (7) | damconuong, macthu, nmkl, truyenfull, webtruyenchu, wikicv, xtruyen |
| `Tiếng Trung` (4) | feixingwen, lcread, sto9, talebed |
| `Video 18+` (3) | hentaiz, hentaivietsub, topxx |
| `Light Novel` (1) | docln (domain mới `docln.sbs`) |
| `Tranh 18+, Comic` (1) | manga18fx |
| `Truyện Việt` (1) | ocua-vu (Nhanhocuaduongvu) |
| `Tiếng Việt;Audio` (1) | **metruyenaudio** — `bookSourceType: 1` (audio), nguồn nói đầu tiên |
| `Tiếng Việt;Video` (1) | **tutienhoi** — `bookSourceType: 4` (video), phim tu tiên thuyết minh / lồng tiếng |
| bỏ trống (2) | alicesw, sang-tac-viet |

Lịch sử: **10** nguồn cũ (286 789 B: damconuong, dualeotruyenkf, gongzicp, jjwxc, manga18fx, mangaball,
novel-archive, novela, sang-tac-viet, wikicv) bị xoá ngày 05-12 ở commit `622936d` cùng đợt dọn. Bản dựng lại có
**19** nguồn (**284 812 B**): giữ **4** nguồn trùng tên, thêm mới **15**. Ngày 06-12 thêm **metruyenaudio**
(**27 815 B**, `bookSourceType: 1`) rồi thêm **tutienhoi** (**33 818 B**, `bookSourceType: 4`) — lane có **21**
nguồn (**346 445 B**).

## Hợp đồng dữ liệu

Mỗi file active là một **object** book source. Trường tối thiểu theo validator:

```json
{
  "bookSourceUrl": "https://example.com",
  "bookSourceName": "Example",
  "bookSourceGroup": "Tiếng Việt",
  "enabled": true,
  "ruleSearch": {},
  "ruleToc": {},
  "ruleContent": {}
}
```

Validator chỉ bắt `bookSourceName`, `bookSourceUrl`, và ít nhất một trong `ruleSearch`/`ruleToc`/`ruleContent` có nội
dung; `bookSourceType` và `enabled` không bị bắt nhưng app cần để hiện đúng. **Không đổi `bookSourceUrl`** của nguồn
đang dùng nếu không có lý do — Legado dùng URL làm định danh (`BookSourceDao` khớp theo `bookSourceUrl`), đổi URL là
mất toàn bộ truyện đã lưu trên kệ và gãy cả nút thêm từ nguồn RSS.

### Nguồn audio (`bookSourceType: 1`)

`metruyenaudio.json` là nguồn nói đầu tiên, khác nguồn chữ ở đúng **một** chỗ: fork phát nhạc bằng
`AudioPlay`, và `AudioPlay.kt:190-197` lấy **kết quả của `ruleContent.content` làm URL file nghe** (rỗng là app
báo "chưa lấy được liên kết tài nguyên"), không có trường riêng cho audio. Vì vậy `ruleContent.content` phải trả
URL media tuyệt đối (`https://…/api/audio/<id>`), không trả văn bản. `ruleToc.chapterUrl` trỏ trang nghe từng
chương, `ruleToc.isVip` bật badge cho chương `coinPrice > 0`, còn `ruleBookInfo` + `ruleSearch`/`ruleExplore` giữ
nguyên khuôn 8/7 khoá như nguồn chữ.

### Nguồn video (`bookSourceType: 4`)

Ba nguồn `Video 18+` lấy từ API công khai hoặc DOM. `tutienhoi.json` là nguồn video đầu tiên **không có API**:
site Next.js render server-side, mọi dữ liệu nằm trong payload RSC nhúng trong HTML. Khác biệt với nguồn chữ:

- `ruleContent.content` phải trả **URL playlist tuyệt đối**, không phải văn bản — cùng cơ chế fork dùng cho audio.
  Với video, app đưa thẳng chuỗi đó cho trình phát, nên có thể nối header bằng phẩy:
  `URL,{"headers":{"Referer":"…"}}`. `tutienhoi` không cần vì server không đòi Referer.
- `ruleToc.chapterUrl` là trang xem (`/xem-phim/…`), `bookUrl` là trang chi tiết (`/chi-tiet-phim/…`) — hai trang
  khác nhau vì chỉ trang xem mới có object `playback`, còn `series_parts` lại nằm ở trang chi tiết.
- Trang không có payload danh sách (`/bang-xep-hang`, `/lich-phat-song`) thì `bookList` phải có đường lùi đọc
  DOM, và ảnh bìa nằm ở **element anh em** của đường link chứ không bên trong `a`, nên phải quét theo hộp chứa.

**Bẫy disguise segment** (đây là chỗ dễ chết nhất): cùng một luồng nhưng site phát bốn khoá
(`hls_url`, `direct_hls_url`, `wrapped_hls_url`, `native_hls_url`). Ba khoá đầu cho playlist có segment tên
`0.css`, `1.js`, `5.webp`, `6.png` và thân file mở đầu bằng PNG header `89 50 4E 47`; MPEG-TS thật bắt đầu ở
**byte 95**. Khoá `native_hls_url` mới là TS nguyên chất: byte đầu `0x47`, độ dài chia hết `188`. Kiểm chứng đã
cắt đúng: bỏ 95 byte đầu thì đọc ra PAT, PMT, chương trình 1, luồng video `0x1b` (H.264) PID 256, luồng audio
`0x0f` (AAC). Vì vậy rule luôn ưu tiên `native_hls_url`, chỉ rơi xuống các khoá kia khi trang đổi.
HHTQ (`references/09`) gặp cùng kiểu nhưng offset 271.

Server chặn request **không có User-Agent** (thiếu UA thì master, media playlist lẫn segment đều `403 text/plain`)
nhưng không đòi cookie lẫn Referer — giữ UA Chrome Android trong `header` là đủ.

## Aggregate

`sources.json` ở root là **array** các object source active, build từ `legado/books/*.json`:

```bash
python3 scripts/catalog.py build      # ghi sources.json, in ra "built ... with 21 book sources"
python3 scripts/catalog.py validate   # kiểm book source + RSS source + aggregate
```

Script bỏ qua file tên `sources.json` và mọi file trong `books/skipped/`, ghi indent 4, giữ nguyên dấu tiếng Việt
và chữ Hán trong `bookSourceComment`. Không sửa `sources.json` tay; sửa file nguồn rồi build lại.

## Import vào app (Legado / fork Novela)

Cài tất cả:

```text
legado://import/importonline?src=https%3A%2F%2Fraw.githubusercontent.com%2Fhongtrantiende%2FExtransion-TTC%2Fmain%2Fsources.json
```

`bookSource` chỉ dùng khi cài một file đơn; aggregate dùng `importonline`. Cài lẻ: đưa raw URL của từng file trong
`legado/books/`.

## Đẩy lên máy thật và test

Thay vì dán tay, dùng dịch vụ web của app (HTTP `1122`, WebSocket debug `1123`):

```bash
python3 legado/skill/devtools/scripts/bridge_debug.py \
  --url <bridge> --src legado/books/<slug>.json --save <key...>
```

Đủ **5** target mới tính là xong: `URL` (Info), `Nhãn::URL` (Khám phá), `++URL` (Toc), `--URL` (Content),
và từ khoá tìm kiếm. Quy trình 8 bước và các luật sắt: `legado/skill/SKILL.md`.

## Thêm / gỡ source

Thêm:
1. Tạo `legado/books/<slug>.json` (slug latin hoá không dấu).
2. `python3 scripts/catalog.py build && python3 scripts/catalog.py validate`.
3. Test đủ 5 target trên máy thật rồi mới commit **cả** file nguồn lẫn `sources.json`.

Gỡ: xoá file, build lại, validate — không để phần tử mồ côi trong aggregate. Muốn giữ mà không phát hành thì dời vào
`legado/books/skipped/`.

## Việc còn nợ ngay trong dữ liệu nguồn

| Việc | File |
|---|---|
| Chuỗi `@css:` lặp ở nhánh sau của `\|\|` (jsoup nổ `SelectorParseException`) | `hentaiz.json`, `hentaivietsub.json` |
| Bìa đang lấy `/240/`, nên lên `/480/` | `macthu.json` |
| Chưa đẩy vào DB máy (`customOrder` 99) | `nmkl.json` |
| Chưa chạy lại 5 target sau khi copy sang repo này | **19** nguồn cũ (metruyenaudio đã chạy đủ 5/5, 06-12) |

## Lỗi thường gặp

| Lỗi | Nguyên nhân |
|---|---|
| Import báo sai định dạng | `sources.json` không phải array object, hoặc thiếu `build` sau khi thêm file |
| Source không xuất hiện | file nằm trong `skipped/`, `enabled: false`, hoặc chưa build |
| Tìm kiếm rỗng | rule search sai / domain đổi |
| Mục lục rỗng | rule toc sai, site chặn, hoặc thiếu `tocUrl` cố ý mà rule không đọc lại HTML trang sách |
| Chương rỗng | rule content sai, nội dung mã hoá hoặc lazy — xem `legado/skill/references/04-anti-scraping.md` |
| Trùng source | hai file cùng `bookSourceUrl` |
