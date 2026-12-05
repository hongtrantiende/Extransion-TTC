# Skill tạo nguồn Legado

Bản sao ngày **05-12-2026** từ repo `hongtrantiende/novela-md3`, commit `f23c8e53c`, đường dẫn gốc
`.qoder/skills/`. **27 file / 202 728 B** (đo lại sau khi thêm §22; cả folder `.agents/skills/` = 28 file / 204 929 B).

| Skill | File | Byte | Dùng khi |
|---|---:|---:|---|
| `legado-source-kit/` | 20 | 150 341 | Hub chính: quy trình 8 bước cho một lượt làm nguồn, **12** tài liệu tham chiếu (`references/01`–`12`), **6** khuôn mẫu (`templates/`), và `experience.md` — nhật ký bài học §1–§22 theo khuôn §0 |
| `legado-source-creation/` | 3 | 31 355 | Chi tiết cú pháp rule: `css` / `xpath` / `json` / `@js:` / `||` / `&&`, các mục trong "Sửa nguồn sách", `examples.md`, `reference.md` |
| `legado-source-devtools/` | 4 | 21 032 | Kết nối máy thật: dịch vụ web HTTP `1122`, WebSocket debug `1123`, POST `/saveBookSource`, script `bridge_debug.py`, `source_roundtrip.mjs`, `ws_debug.ps1` |

## Thứ tự đọc

1. `legado-source-kit/SKILL.md` — nó là mục lục, chỉ đường sang từng `references/NN`.
2. Cần hiểu rule sâu hơn → `legado-source-creation/SKILL.md`.
3. Cần test trên máy → `legado-source-devtools/SKILL.md`.
4. Làm xong một nguồn → **ghi bài học mới** vào `legado-source-kit/experience.md` theo khuôn §0 (mục kế tiếp **§23**),
   rồi chắt phần tái sử dụng sang `references/` tương ứng.

## Lưu ý về đường dẫn chéo

Trong skill có các tham chiếu kiểu `docs/dev/operating-knowledge.md`, `docs/dev/source-knowledge.md`,
`.qoder/sources/…`, `api.md`. **Chúng trỏ về repo gốc `hongtrantiende/novela-md3`, không phải repo này**, ví dụ
`https://github.com/hongtrantiende/novela-md3/blob/main/docs/dev/operating-knowledge.md`. Kiến thức của **repo này**
nằm ở `../AGENTS.md`, `../../docs/` và `../../memory/`.

`.qoder/skills/` bị `.gitignore` của repo này chặn, nên skill đặt ở `.agents/skills/` — cùng chuẩn mà
`kychitoge/vbook-ext-admin` dùng cho skill `vbook-extensions` (`.agents/skills/<ten>/SKILL.md`), Codex / Cursor /
Gemini CLI tự nhận diện được.
