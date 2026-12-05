# 08 — Ràng buộc repo và quy trình đóng góp (áp dụng MỌI lượt)

## A. Ngôn ngữ và ký tự

- Trả lời user và viết prose/comment trong file: **tiếng Việt có dấu đầy đủ**.
- **Commit message + release note: thuần ASCII** — 0 ký tự > 127, 0 dấu backtick.
- **Cấm tuyệt đối** trong mọi dòng THÊM MỚI: chữ Hán (U+3000–U+9FFF, U+FF00–U+FFEF) và emoji (> U+1F000).
  Nội dung do upstream mang vào thì **ghi rõ nguồn gốc**, không tính là dòng của ta.
- Bộ quét bắt buộc chạy **trước khi commit**:

```bash
git -c core.quotepath=false diff -U0 | python3 - <<'PY'
import sys
add=[l[1:] for l in sys.stdin.read().split('\n') if l.startswith('+') and not l.startswith('+++')]
cjk=[c for l in add for c in l if 0x3000<=ord(c)<=0x9FFF or 0xFF00<=ord(c)<=0xFFEF]
emo=[c for l in add for c in l if ord(c)>0x1F000]
inv=[c for l in add for c in l if ord(c) in (0x200b,0x200c,0x200d,0x200e,0x200f,0x2060,0xfeff)]
print('added',len(add),'CJK',len(cjk),'emoji',len(emo),'invisible',len(inv))
PY
```

  Lượt gần nhất: **114** dòng thêm, 0/0/0. Đã hai lần chữ Hán lọt vào: 5 cụm nhãn tab trong comment của `gen_fxw.py`, và hai chỗ
  trong docs (`AES` + một động từ giải mã, `thu gian` + `lu vao tu`). Cach xu ly: thay bang mo ta
  ASCII/tieng Viet roi quat lai, khong dung cach xoa ca dong.

## B. Nhánh và push

- Repo `hongtrantiende/novela-md3` mount tại `/data/workspace/novela-md3`; GitHub **đã đổi tên** sang
  `hongtrantiende/Novela-MD3` nên push vẫn chạy nhưng in warning "repository moved".
- **Năm nhánh luôn cùng head**: `qoder/general-session-kawwbj`, `upgrade/3.26.31`, `upgrade/3.26.32`,
  `upgrade/3.26.33`, `upgrade/3.26.33-936e786`. Cú pháp: `git push origin HEAD:refs/heads/<nhánh>`.
- **`main` chỉ push khi người dùng yêu cầu rõ cho từng lượt.** Luật cũ "không bao giờ push lên `main`" đã được chính
  người dùng đổi ngày 05-12-2026: lượt đó yêu cầu đồng bộ, `main` đi từ `7d4eee32d` lên cùng head (**11** commit được
  đưa lên, toàn bộ nằm trong `.qoder/` và `docs/dev/`, không chạm một dòng code app nào). Mặc định vẫn là
  **không đụng `main`** — làm việc trên nhánh nâng cấp, chỉ push khi user nói.
- Submodule `modules/miuix`, `modules/coui`, `modules/mochi` là **chỉ đọc**; sửa fork phải đánh dấu `// VH-FORK:`.

## C. Tài liệu phải cập nhật mỗi lượt

| File | Nội dung |
|---|---|
| `docs/dev/operating-knowledge.md` | mục §4.x mới cho từng lượt + sửa hàng liên quan ở bảng §1 |
| `docs/dev/source-knowledge.md` | §4.4x theo từng nguồn (selector, số đo, trạng thái) |
| `.qoder/sources/README.md` | hàng của nguồn trong bảng (một ô dài, đủ số đo để người sau không phải đo lại) |
| `.qoder/skills/legado-source-kit/experience.md` | bài học **quy trình**, không lặp số liệu case |
| `.qoder/skills/legado-source-kit/**` | nếu có luật/mã lỗi/khuôn mới |

**Mọi khẳng định phải kèm số đo thật** (byte, ký tự, số thẻ, số trang, số mục, md5). Không có số thì ghi rõ "chưa đo".

## D. Bàn giao file

File giao cho user thì **bắt buộc** gọi `DeliverArtifacts` bằng đường dẫn tuyệt đối, sau khi xác minh file tồn tại
và khác rỗng. Không giao file tạm/sản phẩm trung gian. Với repo: push thành công mới được coi là đã giao.

## E. Việc còn treo (tính đến 05-12-2026)

1. Đẩy `nmkl.json` vào DB máy (file đã có, order **99**, DB **chưa** có).
2. Sửa `@css:` lặp ở `hentaiz.json` và `hentaivietsub.json` (lỗi trần engine 01 §A).
3. Nâng bìa macthu `/covers-nho/240/` → `/480/` — phải đổi `coverUrl` sang `@js:`.
4. Chạy full unit test cho bản `3.26.33.100`.
5. Bắt đầu lưu fixture đo vào `.qoder/sources/fixtures/<nguon>/` (06 §F).
