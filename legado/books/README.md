# `legado/books/` — book source Legado

Mỗi nguồn sách một file JSON tên `<slug>.json` (`slug` latin hoá không dấu, không thêm chữ "Truyen/Doc/Sach").
Trường bắt buộc theo `scripts/catalog.py`: `bookSourceName`, `bookSourceUrl`, và ít nhất một trong
`ruleSearch` / `ruleToc` / `ruleContent` phải có nội dung.

Aggregate sinh tự động, **không sửa tay**:

```bash
python3 scripts/catalog.py build      # ghi sources.json ở root repo
python3 scripts/catalog.py validate   # kiểm cả book lẫn RSS
```

Muốn giữ một nguồn ngoài aggregate (nguồn chờ, nguồn dễ chết) thì đặt vào `books/skipped/`.
Hai loại file backup bị `.gitignore`: `*.orig.json` và `*.V*-device-backup.json`.

Cách viết rule: đọc `../skill/creation/SKILL.md`. Kinh nghiệm thực chiến: `../skill/experience.md`.
Kiểm kê đầy đủ kèm số đo từng nguồn: `../skill/references/09-source-inventory.md`.

## Trạng thái hiện tại (đo 07-12-2026, sau khi đổi cách chọn kiểu sắp xếp khi tìm kiếm của `sangtacviet`)

| Chỉ số | Số đo |
|---|---|
| Nguồn hợp lệ (`catalog.py validate`) | **22**, `OK: 0 errors, 0 warning(s)` |
| Byte JSON trong folder | **375 462 B** |
| Tab khám phá cộng dồn | **1018** |
| Chỗ `{{page}}` cộng dồn | **756** |
| Khối `@js:` cộng dồn | **239** |
| Nguồn dùng `exploreUrl` dạng mảng JSON | **20/22** (`damconuong`, `wikicv` dùng chuỗi `Tên::URL`) |
| `sources.json` root | **383 959 B**, **22** phần tử |

Nhóm (`bookSourceGroup`, đếm theo phần trước dấu `;`, nên `Tiếng Việt;Audio` và `Tiếng Việt;Video` tính vào
`Tiếng Việt`): `Tiếng Việt` **9**, `Tiếng Trung` **4**, `Video 18+` **3**,
`Light Novel;Nước ngoài;docln` **1**, `Tranh 18+,Comic` **1**, `Truyện Việt` **1**, và **2** nguồn bỏ trống
(`alicesw`, `sang-tac-viet`).

**`sang-tac-viet` là nguồn duy nhất cho chọn kiểu sắp xếp lúc tìm kiếm** — nhưng **không** bằng nhãn `searchUrl`
(fork chỉ chạy URL đầu tiên, không có UI chọn sub-source) và **không** bằng biến nguồn (`ReferenceError`); mà bằng
đuôi từ khoá: `truong sinh#tuan`, `tu tien#moi`, `truong sinh#khong`. Không ghi gì = **lượt đọc tổng** (`sort=view`).
Bảng tag + số đo đối chiếu site: `../skill/experience.md` §28.

Lịch sử: **10** nguồn cũ (`dualeotruyenkf`, `gongzicp`, `jjwxc`, `mangaball`, `novel-archive`, `novela`,
`damconuong`, `manga18fx`, `sang-tac-viet`, `wikicv` — 286 789 B) bị xoá ngày 05-12 ở commit `622936d`; đợt dựng lại
này lấy nguyên file đã kiểm chứng bằng điện thoại trong repo `hongtrantiende/novela-md3` (`.qoder/sources/`), giữ lại
**4** nguồn cũ trùng tên và thêm mới **15**, loại bản đối chiếu `sang-tac-viet.pristine.json`. Muốn xem bản cũ:
`git checkout backup/pre-cleanup-20261205 -- legado/books`.
Ngoại lệ đối chiếu: `sang-tac-viet.json` (**20 578 B**) đã **lệch** so với bản gốc ở `novela-md3` vì thêm
cơ chế sắp xếp lúc tìm kiếm vào `searchUrl` (07-12); các nguồn khác vẫn nguyên trạng.

## Ngoại lệ ký tự (có chủ đích, đừng "làm sạch")

Ràng buộc 0 chữ Hán / 0 emoji áp dụng cho **chữ do repo này viết** (README, docs, commit message). File nguồn JSON là
bản sao **nguyên trạng** từ `hongtrantiende/novela-md3`: sửa một ký tự là mất khả năng đối chiếu, và ở nhiều nguồn
Trung ký tự đó nằm ngay trong rule nên sửa là hỏng nguồn. Đo thật số ký tự ngoài vùng cho phép:

| File | Số ký tự | Nằm ở trường nào |
|---|---:|---|
| `alicesw.json` | **430** | `bookSourceComment` (872 ký tự), `ruleContent.content` (650), `ruleSearch.kind` (271) |
| `sto9.json` | **30** | `bookSourceComment` (2 053), `ruleBookInfo.wordCount` (53), `ruleContent.replaceRegex` (34) |
| `talebed.json` | **4** | `checkKeyWord` và `ruleSearch.checkKeyWord` |
| `manga18fx.json` | **3** | ba emoji `U+1F525`, `U+1F38C`, `U+1F4DA` trong nhãn tab của `exploreUrl` |
| `sources.json` (root, sinh tự động) | **483** | tổng hợp từ các nguồn trên |

Hai nguồn khác vẫn giữ nguyên escape `\uXXXX` nên file là ASCII thuần dù giá trị sau parse có chữ Hán:
`lcread.json` (**13** ký tự), `nmkl.json` (**3**). Hệ quả thực tế: khi quét diff, **5** file JSON là nơi duy nhất báo
CJK/emoji — đó là dữ liệu nguồn, không phải văn bản viết mới.

## Việc còn nợ trên dữ liệu nguồn

- `hentaiz.json` + `hentaivietsub.json`: vẫn còn chuỗi `@css:` lặp ở nhánh sau của `||` (Legado đưa nguyên cụm cho
  jsoup nên nhánh đó nổ `SelectorParseException`).
- `macthu.json`: bìa đang lấy `/240/`, nên nâng lên `/480/`.
- `nmkl.json` (order 99): chưa đẩy vào DB máy.
- `hongguoduanju.json` (order 102): offline **65/65**, đã cài lại vào app sau khi bật đăng nhập và đo qua cầu nối
  không hồi quy (Search 10, Khám phá 3 tab × 24, Toc 5, Content ra MP4 thật); vô danh thì mỗi phim chỉ giai được
  **3-5 tập đầu** kể cả phim `pay_type: 0` — đây là cửa tài khoản nên nguồn đã bật `enabledCookieJar` + `loginUrl`,
  **chưa đo lại sau khi người dùng đăng nhập**, và chưa có ai bấm play thật (`legado/skill/experience.md` §26).
- Cả **19** nguồn ở đây là **bản sao file** trừ ba nguồn dựng mới (`metruyenaudio`, `tutienhoi`,
  `hongguoduanju`); muốn chắc phải
  test lại qua dịch vụ web 1122/1123 bằng
  `../skill/devtools/scripts/bridge_debug.py`.
