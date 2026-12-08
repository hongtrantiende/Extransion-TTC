# Skill tạo nguồn Legado (một thư mục duy nhất)

Ngày **05-12-2026** ba skill được gộp về **một** folder `legado/skill/` (trước đây nằm rải ở
`.agents/skills/legado-source-kit/`, `legado-source-creation/`, `legado-source-devtools/`). Nội dung chép từ repo
`hongtrantiende/novela-md3`, commit `eac542e88`, đường dẫn gốc `.qoder/skills/`.

**27 file / 304 898 B** (đo `git ls-files` + `wc -c`, 08-12, đã trừ phần byte rút gọn khi sửa link nội bộ).

| Phần | File | Byte | Dùng khi |
|---|---:|---:|---|
| `SKILL.md` | 1 | 9 343 | Hub — ba luật sắt, vòng 8 bước, bảng "tình huống → file cần đọc" |
| `experience.md` | 1 | 152 604 | Nhật ký bài học §1–§31 theo khuôn §0; mục kế tiếp là **§32** |
| `references/01`–`11` | 11 | 76 669 | Từng chuyên đề: giới hạn engine, cú pháp rule, các trường, chống scraping, khám phá/search, cầu nối máy, mã lỗi, luật repo, kiểm kê nguồn, skill ngoài, site khó |
| `templates/` | 6 | 9 418 | Khuôn: bảng expectation, `explore-tabs.json`, `harness_rule.py`, 3 khuôn `@js:` |
| `creation/` | 3 | 31 283 | Cú pháp rule chi tiết: `css` / `xpath` / `json` / `@js:` / `\|\|` / `&&`, các mục trong "Sửa nguồn sách", `reference.md`, `examples.md` |
| `devtools/` | 4 | 20 996 | Kết nối máy thật: dịch vụ web HTTP `1122`, WebSocket debug `1123`, POST `/saveBookSource`, script `bridge_debug.py`, `source_roundtrip.mjs`, `ws_debug.ps1` |

Riêng phần kit (hub + nhật ký + references + templates) là **19 file / 245 494 B**; bản gốc ở `novela-md3`
**155 780 B / 20 file** — hai số lệch nhau vì viết lại §6 cho khớp folder gộp, vì đã bỏ tài liệu đăng chợ của lane
bị gỡ, và vì bảy mục nhật ký mới §24 (audio), §25 (video), §26 (nguồn video Hoa), §27–§28 (sắp xếp khi tìm kiếm),
§29 (khám phá cho `twkan`), §30 (Việt hoá `alicesw-com`) và §31 (form đăng nhập + chip trạng thái `sangtacviet`).

## Điểm khác bản gốc (chỉ đường dẫn, không đổi chữ)

Bản sao này khác `novela-md3` đúng **9** chỗ link nội bộ, tất cả đều là đường dẫn:

- `SKILL.md`: `../legado-source-creation/` → `creation/`, `../legado-source-devtools/` → `devtools/` (3 dòng).
- `creation/SKILL.md`: `../legado-source-kit/…` → `../…` (4 chỗ).
- `devtools/SKILL.md`: `../legado-source-kit/…` → `../…` (2 chỗ).
- `SKILL.md` mục 6: số liệu folder viết lại cho khớp bản gộp + thêm số lane `legado/books`, `legado/rss`.
- `references/09-source-inventory.md`: **bản riêng cho repo này** — kê 25 book source + 2 RSS source đang nằm
  trong `legado/`, kèm bẫy từng nguồn và hợp đồng validator; bản gốc kê 22 file trong `.qoder/sources/`.
- `experience.md` và `references/10-external-skills.md`: sao từ `eac542e88`, sau này chỉ cắt/bỏ các mục nói về lane
  extension đã gỡ, phần chữ còn lại giữ nguyên.

## Thứ tự đọc

1. `SKILL.md` — nó là mục lục, chỉ đường sang từng `references/NN`.
2. Cần hiểu rule sâu hơn → `creation/SKILL.md`.
3. Cần test trên máy → `devtools/SKILL.md`.
4. Cần biết nguồn nào đang có và bẫy của nó → `references/09-source-inventory.md`.
5. Làm xong một nguồn → **ghi bài học mới** vào `experience.md` theo khuôn §0 (mục kế tiếp là **§32**),
   rồi chắt phần tái sử dụng sang `references/` tương ứng.

## Vì sao không còn ở `.agents/skills/`

`.qoder/` bị `.gitignore` của repo này chặn nên skill không thể nằm chỗ gốc của nó; khi gộp thành một folder
thuộc lane Legado, skill nằm cạnh chính dữ liệu nó mô tả (`legado/books/`, `legado/rss/`) và repo chỉ còn đúng
hai lane dữ liệu là nguồn sách và nguồn RSS. Đầu vào cho agent vẫn là `.agents/AGENTS.md` — file đó giờ trỏ thẳng
tới `legado/skill/SKILL.md`.

## Lưu ý về đường dẫn chéo

Trong skill vẫn còn các tham chiếu kiểu `docs/dev/operating-knowledge.md`, `docs/dev/source-knowledge.md`,
`.qoder/sources/…`, `.qoder/skills/…`, `api.md`. **Chúng trỏ về repo gốc `hongtrantiende/novela-md3`, không phải
repo này**, ví dụ `https://github.com/hongtrantiende/novela-md3/blob/main/docs/dev/operating-knowledge.md`.
Kiến thức của **repo này** nằm ở `../../.agents/AGENTS.md`, `../../docs/` và `../../memory/`.
