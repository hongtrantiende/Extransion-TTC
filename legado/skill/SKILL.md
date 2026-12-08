---
name: legado-source-kit
description: Bộ quy trình TRỌN GÓI tạo - sửa - test nguồn truyện cho Legado/Novela-MD3, gom từ 18 lượt làm nguồn thật + khảo sát skill bên ngoài. Gom lại ở một chỗ: luật sắt, vòng 5 mốc (Search/Info/Toc/Content/Explore), bảng mã lỗi gắn với từng trường rule, trần của rule engine, bảy lớp chống thu thập + phân loại web khó (403/challenge, TLS chết, captcha, chương khoá VIP), cầu nối điện thoại, ràng buộc ASCII của repo, và kho số liệu 22 file nguồn. Dùng khi: tạo nguồn mới, sửa rule, nguồn trả rỗng, mục lục trống, nội dung bị mã hoá, watermark, site chặn Cloudflare hoặc captcha, debug qua dịch vụ web, đẩy nguồn vào DB máy, đối chiếu DB với file.
---

# Legado source kit — một folder duy nhất cho việc làm nguồn

Folder này là **bản tổng hợp**, gồm cả **nhật ký kinh nghiệm** (`experience.md`, nhận §1–§18 khi chuyển từ
`creation/` sang đây, nay đã tới **§22**) — nghĩa là folder này vừa là quy trình, vừa là **nơi ghi kiến thức mới**.
Những chỗ sâu vẫn giữ nguyên và được dẫn chiếu: `creation/` (viết rule + nguồn mẫu),
`devtools/` (công cụ kết nối máy), `docs/dev/source-knowledge.md` + `docs/dev/operating-knowledge.md`
(số liệu từng case).

## 0. Ba luật sắt

1. **Không viết selector trước khi ghi giá trị kỳ vọng.** Mỗi mốc phải có bảng "trường → giá trị phải ra" đo từ HTML thật,
   viết ra trước khi đụng vào rule. Không có kỳ vọng thì không có tiêu chí đỗ.
2. **Không sửa selector khi chưa thấy log input/output thật.** Đặt `java.log(...)` (hoặc đọc log cầu nối) ở bước đang hỏng,
   xác nhận chuỗi đi vào và chuỗi đi ra, rồi mới sửa. Sửa mò là nguồn gốc của mọi vòng lặp "đổi selector → vẫn rỗng".
3. **Nguồn chưa chạy đủ 5 mốc trên điện thoại thật thì coi như chưa test.** Harness offline xanh mà máy vẫn hỏng —
   đã xảy ra **3 lần liên tiếp** với cùng một nguồn (watermark sau giải mã, `ruleBookInfo` rỗng, thẻ chết).

## 1. Vòng 5 mốc, theo đúng thứ tự này

```
RED: ghi ky vong  ->  GREEN: viet rule  ->  DO cau noi / harness  ->  SO KHOP  ->  REFACTOR  ->  LUU FIXTURE
```

| # | Mốc | Key cầu nối | Phải ra | Bẫy hay gặp nhất |
|---|---|---|---|---|
| 1 | **Search** | `<từ khoá>` trần | `bookList` > 0, mỗi thẻ có `name` + `bookUrl` | `checkKeyWord` chọn sai (site đẩy tác giả sang khối khác) |
| 2 | **Info** | `URL` tuyệt đối | `name`, `author`, `kind`, `intro`, `coverUrl`, **`tocUrl`** | tin `og:novel:*` (đo Feixingwen: chỉ **3/8** trang có) |
| 3 | **Toc** | `++URL` | `chapterList` > 0, `chapterName` sạch, **`chapterUrl` tuyệt đối** | trả mảng JS thuần → **0** mục lục, im lặng |
| 4 | **Content** | `=URL` | thân chương, **0** ký tự vô hình, **0** entity sót | watermark nằm SAU lớp giải mã; `##` không với tới |
| 5 | **Explore** | `Nhãn::URL` | mỗi tab ra số thẻ = số đo HTML | `exploreUrl` chuỗi `&&` dính 1 tab; `type:"text"` là ô nhập |

Thứ tự có lý do: mốc sau **ăn kết quả** của mốc trước (`bookUrl` → `tocUrl` → `chapterUrl`). Làm ngược thứ tự = đoán.

## 2. Cờ đỏ — thấy là dừng, quay lại bước đo

- Viết xong cả 5 khối rule mới chạy lần đầu.
- Rule Info lấy từ `<meta>` khi mới xem 1–2 trang.
- `chapterList` trả mảng JS hoặc chuỗi nối.
- Hai cặp `##` trong một rule (engine chỉ cắt **một** cặp).
- Lặp lại `@css:` ở nhánh sau `||`.
- `chapterUrl` tương đối.
- Pipe stdout của helper cầu nối vào `head`.
- So `dict` DB máy với file JSON mà không trừ 3 khoá app tự bơm.
- Đặt tên nguồn theo thương hiệu trong `<title>` thay vì theo domain.

## 3. Bảng mã lỗi — dùng mã, đừng dùng cảm giác (chi tiết: [references/07-error-codes.md](references/07-error-codes.md))

`SEARCH_EMPTY` · `SEARCH_SELECTOR_EMPTY` · `BOOK_URL_EMPTY` · `BOOK_URL_MALFORMED` · `DETAIL_SELECTOR_EMPTY` ·
`DETAIL_TOC_URL_EMPTY` · `TOC_SELECTOR_EMPTY` · `TOC_EMPTY` · `CHAPTER_URL_EMPTY` · `CHAPTER_URL_MISSING_WEBVIEW` ·
`CONTENT_SELECTOR_EMPTY` · `CONTENT_WATERMARK_DIRTY` · `TOC_JS_WRONG_TYPE` · `HTTP_BLOCKED` · `CAPTCHA_DETECTED` ·
`DEAD_CARD` · `BRIDGE_UNREACHABLE`

Mỗi mã phải kèm **tên trường rule** (`ruleToc.chapterList`) và **biên pháp sửa** — đó là thứ học được từ
`Narylr350/book-source-creator-skill` (22 124 B tài liệu validator) và nó đã cứu đúng ca thẻ chết `108335933136965`.

## 4. Mở file nào khi nào

| Tình huống | Mở |
|---|---|
| Sắp viết rule mà chưa biết engine cắt chuỗi thế nào | [references/01-engine-limits.md](references/01-engine-limits.md) |
| Cần nhớ cú pháp `||` `&&` `##` `<` `$` `{{js}}` `@js:` | [references/02-rule-syntax.md](references/02-rule-syntax.md) |
| Cần danh mục trường JSON của nguồn và 6 khối rule | [references/03-fields.md](references/03-fields.md) |
| Site mã hoá nội dung, chèn watermark, Cloudflare, chặn sandbox | [references/04-anti-scraping.md](references/04-anti-scraping.md) |
| **Gặp web khó: 403/challenge, TLS chết, captcha, chương khoá VIP** | [references/11-hard-sites.md](references/11-hard-sites.md) |
| Viết tab khám phá / searchUrl / phân trang | [references/05-explore-search.md](references/05-explore-search.md) |
| Sandbox bị Cloudflare chắn, không lấy được HTML để khảo sát | [experience.md](experience.md) §29 — ép app in nguyên trang ra log cầu nối |
| Cần bật cầu nối, đẩy nguồn, đọc log, đối chiếu DB | [references/06-device-bridge.md](references/06-device-bridge.md) |
| Báo cáo lỗi / viết `bookSourceComment` | [references/07-error-codes.md](references/07-error-codes.md) |
| Trước khi commit, push, giao file cho user | [references/08-repo-rules.md](references/08-repo-rules.md) |
| Xem kho 24 file nguồn và trạng thái đo | [references/09-source-inventory.md](references/09-source-inventory.md) |
| Xem skill của dự án khác đáng lấy gì | [references/10-external-skills.md](references/10-external-skills.md) |
| **Có bài học mới sau một lượt làm nguồn** | **ghi vào [experience.md](experience.md)** — khuôn ở §0 của file đó |
| Cần khuôn `@js:` mục lục xáo trộn / giải AES / tab khám phá | [templates/](templates/) |

## 5. Quy trình một lượt làm nguồn (rút gọn còn 8 bước)

1. `curl` trang chủ + 1 trang tìm kiếm + **8** trang sách + 1 trang chương + 2 tab khám phá → lưu vào fixtures.
2. Đếm thẻ thật bằng Python (bs4) **trước** khi chọn selector: `len(soup.select(...))` trên 8 trang, không phải 1.
3. Ghi bảng kỳ vọng (mỗi mốc 3–6 dòng).
4. Viết rule theo khuôn ở [references/02](references/02-rule-syntax.md), dùng templates nếu site khó.
5. Đo offline: bs4 harness mô phỏng `splitRule` + `getResultLast` + `makeUpRule` (xem `01`), Node shim cho `@js:`.
6. Qua máy: `bridge_debug.py --src ... [--save]` chạy đủ **5** key, log ra file, đọc bằng số.
7. Ghi bài học mới vào [experience.md](experience.md) theo khuôn §0 của file đó, rồi cập nhật
   `docs/dev/source-knowledge.md` + `operating-knowledge.md` + `.qoder/sources/README.md` —
   **mọi khẳng định phải kèm số đo**.
8. Scan `git diff -U0` (0 CJK, 0 emoji, 0 ký tự vô hình), commit ASCII, push **5 nhánh**, `DeliverArtifacts` file nguồn.

## 6. Con số hiện tại (đo 05-12-2026)

- **22** file trong `.qoder/sources/` = **20** `BookSource` (trong đó 1 bản `*.pristine.json` để đối chiếu) + **2** `RssSource`.
- DB máy: **33** nguồn (`GET /getBookSources`, 986 141 B); `Feixingwen` order **96**, `Macthu` **97**, `Lcread` **18**;
  `Nmkl` **chưa** được đẩy vào DB dù file đã có.
- Upstream `HapeLee/legado-with-MD3`: `compare/d0ea4ebea...main` = **ahead 0 / behind 0** — ta đang ở đúng head.
- Folder này (bản sao đã gộp **một** chỗ): **27** file = 1 hub + **11** references + **6** templates + 1 nhật ký
  kinh nghiệm + `creation/` **3** + `devtools/` **4** + 1 `README.md` (đo `os.walk`, 06-12-2026).
- `experience.md`: **147 764 B**, **31** heading (`## 0`, `## 0.1`, `## 1`…`## 31`, không có §20–§21) — mục kế
  tiếp là **§32**, ghi theo khuôn §0.
- Tổng byte folder: **296 497 B** / **27** file; riêng phần kit (hub + references + templates + nhật ký)
  **275 501 B** / **23** file. Bản gốc trong `hongtrantiende/novela-md3` là **155 780 B** / **20** file — phần lệch
  do đổi link nội bộ khi gộp folder, phần còn lại do bỏ hẳn tài liệu đăng chợ của lane đã gỡ.
- Lane nguồn của repo này: `legado/books` **24** JSON / **444 414 B**, `legado/rss` **2** JSON / **18 948 B**;
  chi tiết và bẫy từng nguồn ở `references/09-source-inventory.md`.
