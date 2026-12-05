# Skill tạo nguồn Legado (một thư mục duy nhất)

Ngày **05-12-2026** ba skill được gộp về **một** folder `legado/skill/` (trước đây nằm rải ở
`.agents/skills/legado-source-kit/`, `legado-source-creation/`, `legado-source-devtools/`). Nội dung chép từ repo
`hongtrantiende/novela-md3`, commit `f23c8e53c`, đường dẫn gốc `.qoder/skills/`.

**28 file / 211 383 B** (đo `os.walk`, 05-12, sau khi sửa link nội bộ vì gộp folder).

| Phần | File | Byte | Dùng khi |
|---|---:|---:|---|
| `SKILL.md` | 1 | 8 865 | Hub — ba luật sắt, vòng 8 bước, bảng "tình huống → file cần đọc" |
| `experience.md` | 1 | 80 810 | Nhật ký bài học §1–§23 theo khuôn §0; mục kế tiếp là **§24** |
| `references/01`–`12` | 12 | 56 924 | Từng chuyên đề: giới hạn engine, cú pháp rule, các trường, chống scraping, khám phá/search, cầu nối máy, mã lỗi, luật repo, kiểm kê nguồn, skill ngoài, site khó, cách đăng chợ vBook |
| `templates/` | 6 | 9 418 | Khuôn: bảng expectation, `explore-tabs.json`, `harness_rule.py`, 3 khuôn `@js:` |
| `creation/` | 3 | 31 283 | Cú pháp rule chi tiết: `css` / `xpath` / `json` / `@js:` / `\|\|` / `&&`, các mục trong "Sửa nguồn sách", `reference.md`, `examples.md` |
| `devtools/` | 4 | 20 996 | Kết nối máy thật: dịch vụ web HTTP `1122`, WebSocket debug `1123`, POST `/saveBookSource`, script `bridge_debug.py`, `source_roundtrip.mjs`, `ws_debug.ps1` |

## Thứ tự đọc

1. `SKILL.md` — nó là mục lục, chỉ đường sang từng `references/NN`.
2. Cần hiểu rule sâu hơn → `creation/SKILL.md`.
3. Cần test trên máy → `devtools/SKILL.md`.
4. Làm xong một nguồn → **ghi bài học mới** vào `experience.md` theo khuôn §0 (mục kế tiếp là **§24**),
   rồi chắt phần tái sử dụng sang `references/` tương ứng.

## Vì sao không còn ở `.agents/skills/`

`.qoder/` bị `.gitignore` của repo này chặn nên skill không thể nằm chỗ gốc của nó; khi gộp thành một folder
thuộc lane Legado, skill nằm cạnh chính dữ liệu nó mô tả (`legado/books/`, `legado/rss/`) và repo chỉ còn đúng
hai lane: `legado/` và `vbook/`. Đầu vào cho agent vẫn là `.agents/AGENTS.md` — file đó giờ trỏ thẳng tới
`legado/skill/SKILL.md` và `vbook/skill/.agents/skills/vbook-extensions/SKILL.md`.

## Lưu ý về đường dẫn chéo

Trong skill vẫn còn các tham chiếu kiểu `docs/dev/operating-knowledge.md`, `docs/dev/source-knowledge.md`,
`.qoder/sources/…`, `.qoder/skills/…`, `api.md`. **Chúng trỏ về repo gốc `hongtrantiende/novela-md3`, không phải
repo này**, ví dụ `https://github.com/hongtrantiende/novela-md3/blob/main/docs/dev/operating-knowledge.md`.
Kiến thức của **repo này** nằm ở `../../.agents/AGENTS.md`, `../../docs/` và `../../memory/`.

Lane vBook counterpart: `../../vbook/skill/` (vendor `kychitoge/vbook-ext` @ `6538d15`, xem `../../vbook/UPSTREAM.md`).
