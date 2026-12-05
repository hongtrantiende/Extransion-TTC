# 09 — Kho nguồn: 22 file trong `.qoder/sources/` (đếm thật 05-12-2026)

`.qoder/sources/README.md` từng ghi "21 tệp JSON" — **đã lỗi thời**: đo lại là **22** file
(**20** `BookSource` trong đó 1 bản `sang-tac-viet.pristine.json` để đối chiếu, + **2** `RssSource`).

| File | Tên nguồn | Domain | `customOrder` | Bấm cỡ | Ghi chú quy trình |
|---|---|---|---|---|---|
| `ocua-vu.json` | Nhanhocuaduongvu | nhanhocuaduongvu.pages.dev | **-10** | 36 134 B | |
| `sang-tac-viet.json` | Sangtacviet | sangtacviet.com | -1 | 19 446 B | nội dung qua `java.evalWebView` (04 §Lớp 7) |
| `sang-tac-viet.pristine.json` | Sangtacviet | sangtacviet.com | -1 | 18 730 B | bản gốc để so |
| `sto9.json` | Sto9 | sto9.com | 0 | 7 320 B | Cloudflare, 4 lỗi chỉ máy thật lộ (§8) |
| `talebed.json` | Talebed | www.talebed.com | 0 | 28 116 B | tab không phân trang (§15) |
| `topxx.json` | Topxx | topxx.vip | 0 | 8 153 B | |
| `truyenfull.json` | Truyenfull | truyenfull.live | 0 | 13 569 B | bìa mờ → fan-out + memo (§11) |
| `webtruyenchu.json` | Webtruyenchu | webtruyenchu.com | 0 | 10 137 B | Next.js, API JSON sau SSR (§12) |
| `wikicv.json` | Wikicv | wikicv.org | 0 | 4 415 B | |
| `xtruyen.json` | Xtruyen | xtruyen.vn | 0 | 17 144 B | |
| `docln.json` | Docln | **docln.sbs** | 3 | 20 938 B | đổi domain vì TLS (§4.58) |
| `manga18fx.json` | Manga18fx | manga18fx.com | 3 | 9 765 B | |
| `damconuong.json` | Damconuong | damconuong.help/ | 10 | 18 092 B | |
| `alicesw.json` | Alicesw | www.alicesw.tw | 15 | 12 683 B | |
| `feixingwen.json` | **Feixingwen** | feixingwen.com | **96** | **16 154 B** | chuẩn nhất hiện nay: 3 lớp chống thu thập + 2 template, đo đủ 5/5 target |
| `macthu.json` | Macthu | macthu.fun | **97** | 9 436 B | SSR RSC, hai bẫy cú pháp rule; bìa `/240/` còn treo |
| `lcread.json` | Lcread | lcread.com | **98** | 21 505 B | **đã có trong DB** (order 18) |
| `nmkl.json` | Nmkl | nmkl.site | **99** | 10 667 B | **chưa vào DB** |
| `hentaiz.json` | Hentaiz | hentaiz.bot | — | 10 295 B | còn lỗi `@css:` lặp sau `||` |
| `hentaivietsub.json` | Hentaivietsub | hentaivietsub.com | — | 10 843 B | còn lỗi `@css:` lặp sau `||` |
| `manga18fx-rss.json` | Manga18fx (RSS) | — | 2 | 10 883 B | `RssSource` |
| `sang-tac-viet-rss.json` | Sáng Tác Việt (RSS) | — | 1 | 8 081 B | `RssSource`, tên có dấu |

**DB máy (đo 05-12):** **33** nguồn, `GET /getBookSources` = 200 / 986 141 B / 2,934 s.
`Feixingwen` (96) và `Macthu` (97) đã có; `Lcread` hiện order **18**; `Nmkl` **chưa có**.

**Quy ước đặt tên (đã chốt, đừng bàn lại):** `bookSourceName` = nhãn chính của domain, viết hoa chữ cái đầu,
giữ phần còn lại; thương hiệu thật nằm trong `bookSourceComment`.
