# Book source Legado

## Trạng thái (đo 06-12-2026, sau khi thêm nguồn audio đầu tiên)

Lane `legado/` được dựng lại **toàn bộ** từ bản đã kiểm chứng trên điện thoại trong repo
`hongtrantiende/novela-md3` (thư mục `.qoder/sources/`). Số đo thật:

| Chỉ số | Số đo |
|---|---|
| Book source hợp lệ | **20** (`catalog.py validate` → `OK: 0 errors, 0 warning(s)`) |
| Byte JSON `legado/books/*.json` | **312 627 B** |
| Aggregate `sources.json` (root) | **320 477 B**, **20** phần tử |
| RSS source | **2** (+ aggregate 19 177 B) |
| Tab khám phá cộng dồn | **935** |
| Chỗ `{{page}}` | **678** |
| Khối `@js:` | **183** |
| Nguồn dùng `exploreUrl` mảng JSON | **18/20** |

Bảng chi tiết từng nguồn (domain, số tab, `customOrder`, cái bẫy của nó):
`legado/skill/references/09-source-inventory.md`.

## Vị trí

```text
legado/books/<slug>.json     source đang dùng (20 file)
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
| bỏ trống (2) | alicesw, sang-tac-viet |

Lịch sử: **10** nguồn cũ (286 789 B: damconuong, dualeotruyenkf, gongzicp, jjwxc, manga18fx, mangaball,
novel-archive, novela, sang-tac-viet, wikicv) bị xoá ngày 05-12 ở commit `622936d` cùng đợt dọn. Bản dựng lại có
**19** nguồn (**284 812 B**): giữ **4** nguồn trùng tên, thêm mới **15**. Ngày 06-12 thêm **metruyenaudio** (**27 815 B**, `bookSourceType: 1`) — lane có **20** nguồn (**312 627 B**).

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

## Aggregate

`sources.json` ở root là **array** các object source active, build từ `legado/books/*.json`:

```bash
python3 scripts/catalog.py build      # ghi sources.json, in ra "built ... with 19 book sources"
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
