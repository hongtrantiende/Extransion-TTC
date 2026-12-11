# Extransion-TTC

Xưởng làm **nguồn đọc** cho app Legado và fork Novela, tổ chức thành hai lane: nguồn sách và nguồn RSS.

Hiện trạng 12-12-2026: `legado/books` có **28** book source (**544 304 B**), `legado/rss` có **2** RSS source
(**18 948 B**); `sources.json` ở root là aggregate **28** phần tử (**552 368 B**). Ngày **09-12-2026** `legado/skill`
được đồng bộ một chiều từ repo `hongtrantiende/novela-md3` @ `219b8a74e` và thêm lane phụ `legado/fixtures` (**4**
file đo thật trên điện thoại qua cầu nối, **7 830 B**). Ngày **11-12** thêm nguồn web `truyendich`, ngày **12-12**
thêm nguồn vòng trong máy `novel-sound` (`127.0.0.1:18921` của app `ch6vip/novel-sound`) kèm **197** tab Khám phá
dựng từ **194** thể loại thật của app và khối **Sách liên quan** ở màn chi tiết.

## Cấu trúc

```text
legado/
  skill/                     MỘT thư mục skill Legado (27 file / 400 736 B): hub, experience.md,
                             references/01-11, templates/, creation/, devtools/
  books/                     28 book source <slug>.json       (544 304 B) + README
  rss/                       2 RSS source <slug>.json         (18 948 B) + sources.json (mảng 2)
  fixtures/                  4 file ket qua do cau noi tren may (7 830 B)
docs/                        kien thuc du an: legado/, project/, phim/  (8 file / 181 774 B)
memory/                      log lich su agent (4 file / 150 733 B, khong phai nguon chuan)
scripts/catalog.py           build + validate catalog
scripts/                     5 file / 19 766 B (catalog.py + 4 script stv_*.mjs)
.agents/                       2 file / 11 519 B  — tổng cả repo: 93 file / 55 894 017 B
sources.json                 aggregate book source ở root — 28 phần tử / 552 368 B, sinh bằng `catalog.py build`
dict.zip, Name.txt, PhienAm.txt, Pronouns.txt, VietPhrase.txt, novela-ner-model-d10.zip
                             du lieu ngon ngu nguyen trong app, giu nguyen o root
```

## Muốn làm gì → mở file nào

| Việc | Mở |
|---|---|
| Làm một nguồn Legado mới từ đầu | `legado/skill/SKILL.md` |
| Tra kho nguồn đang có (28 nguồn, 1225 tab tĩnh, 880 chỗ `{{page}}` trong `exploreUrl`, bẫy từng nguồn) | `legado/skill/references/09-source-inventory.md` |
| Tra cú pháp rule (`css`/`xpath`/`json`/`@js:`/`\|\|`/`&&`) | `legado/skill/creation/SKILL.md` |
| Test nguồn trên máy thật qua dịch vụ web | `legado/skill/devtools/SKILL.md` |
| Bài học các lượt trước (§1–§35) | `legado/skill/experience.md` |
| Hiểu/sửa book source đang có | `docs/legado/books.md` |
| Hiểu/sửa RSS source | `docs/legado/rss.md` |
| Web khó: 403/challenge, TLS chết, captcha, chương VIP | `legado/skill/references/11-hard-sites.md` |
| Chống cào nguồn phim trên web: 10 lớp từ TLS tới chắn bot | `docs/phim/chong-cao-nguon-phim.md` |
| Bảng vá hiện trạng web phim: 16 lỗi, cách vá, kết quả | `docs/phim/bang-va-hien-trang.md` |
| Quy ước repo, thứ tự đọc của agent | `.agents/AGENTS.md` |

## Dựng lại nguồn

### Book source Legado (`legado/`)

1. Đọc hết `legado/skill/SKILL.md` rồi làm theo quy trình 8 bước (đo offline trước, qua máy sau).
2. Đặt file nguồn vào `legado/books/`, RSS vào `legado/rss/` (RSS phải tự thêm vào mảng `legado/rss/sources.json`;
   từng file nguồn RSS phải là **object**, không phải mảng).
3. Build + validate:
   ```bash
   python3 scripts/catalog.py build
   python3 scripts/catalog.py validate
   ```
   Kết quả mong đợi hiện tại: `OK: 0 errors, 0 warning(s)` với `books: 26 active`, `rss: 2 active`.
4. Test thật bằng `legado/skill/devtools/scripts/bridge_debug.py` (đủ 5 key `URL` / `Nhãn::URL` / `++URL` / `--URL` /
   từ khoá) rồi mới publish.

### Nguồn hợp lệ để tham chiếu khi làm nguồn mới

1. Lấy một file trong `legado/books/` làm khuôn, sửa `bookSourceName`, `bookSourceUrl`, `bookSourceGroup` rồi viết lại
   rule theo số đo HTML thật của site.
2. Với tab khám phá và phân trang, xem `legado/skill/references/05-explore-search.md`; với site chặn, xem
   `legado/skill/references/04-anti-scraping.md` và `11-hard-sites.md`.
3. RSS cùng khuôn với book source nhưng tách riêng ở `legado/rss/`; muốn bổ sung phải tự thêm phần tử vào
   `legado/rss/sources.json`.

Base raw khi dựng lại catalog:

```text
https://raw.githubusercontent.com/hongtrantiende/Extransion-TTC/main
```

## Ghi chú

- `dict.zip` (**11 103 284 B**) cùng `VietPhrase.txt`, `Name.txt`, `PhienAm.txt`, `Pronouns.txt`,
  `novela-ner-model-d10.zip` là dữ liệu app tải về — **không** di chuyển khỏi root, **không** xoá.
- Repo chỉ còn hai lane dữ liệu là book source và RSS source; không có catalog extension nào ở root, nên
  `sources.json` là entry point duy nhất mà app đọc khi cài cả cụm nguồn.
