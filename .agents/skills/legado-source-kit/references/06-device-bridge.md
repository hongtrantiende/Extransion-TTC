# 06 — Cầu nối điện thoại: bật, đẩy, đo, đối chiếu

## A. Kiến trúc đang dùng (agent ở cloud)

Sandbox không vào được IP LAN của máy ⇒ chiều duy nhất sống là **máy gọi ra ngoài**:
`app (Ktor 1122 HTTP / 1123 WS) -> Caddy :18080 (basic_auth) -> cloudflared quick tunnel -> https://<ten>.trycloudflare.com`

Tool: **`docs/dev/tools/novela-up`** copy vào Termux (`pkg install -y caddy cloudflared curl`).

1. Trên máy: `bash ~/novela-up` → in ra **3 dòng** `url = ...`, `user = qoder`, `pass = ...`
   (kèm cờ `PASS VUA SINH MOI` nếu vừa tạo `~/.novela_pass`). Người dùng copy nguyên khối gửi cho agent.
2. `bash ~/novela-up status` cũng in lại url + user + pass. Đổi pass → script `caddy reload` tại chỗ.
   **Tunnel chết thì cloudflared đổi tên URL khác** ⇒ phải xin lại `url` (pass thường giữ nguyên).
3. Trên sandbox: lưu pass vào `/root/.novela_pass`.

## B. Helper và hợp lệ của key

```bash
python3 .qoder/skills/legado-source-devtools/scripts/bridge_debug.py \
    --url https://<ten>.trycloudflare.com --user qoder --pass "$(cat /root/.novela_pass)" \
    --src .qoder/sources/<nguon>.json [--save] [--log /tmp/x.log] [--timeout 60] \
    "<tu-khoa>"  "https://.../book/123.html"  "++https://.../catalog/"  "=https://.../txt.html"  "Nhan::https://.../rank/"
```

| Key | Target | Lưu ý |
|---|---|---|
| `<từ khoá>` trần | **Search** | |
| `URL` tuyệt đối | **Info** (kèm Toc + Content chuỗi) | |
| `++URL` | **Toc** | |
| `=URL` | **Content** | `=URL` là alias của `--URL`; helper nhận key ở **vị trí** nên `--URL` bị argparse nuốt |
| `Nhãn::URL` | **Explore** | |

**Ràng buộc đã trả giá:**
- **`--src` BẮT BUỘC mọi lần chạy**, kể cả khi không `--save` — thiếu là lỗi `the following arguments are required: --src`.
- **Không pipe stdout của helper vào `head`** — helper in từng frame WS, `head` đóng pipe sớm gây `BrokenPipeError`
  làm chết luôn các key còn lại. Muốn xem ít: `> /tmp/out.log 2>&1` rồi grep trên file.
- `--save` = `POST /saveBookSource` — **quyền GHI**, báo user trước.
- Log đọc theo **con số**: app in `┌<nhãn>` rồi `└<giá trị>`; `└...:0` = rule list sai; `◇...:N` = số sách thật.

## C. Mã lỗi tầng cầu nối (đo thật)

| Triệu chứng | Nghĩa | Xử lý |
|---|---|---|
| HTTP **401** | pass Caddy khác pass đang dùng | xin lại khối cred từ `novela-up` |
| HTTP **530** / code **1033**, WS rớt ngay | tunnel chết | chạy lại `novela-up`, lấy **URL mới** |
| Cổng 18080 trả **401** khi curl thẳng | **đúng** — Caddy đang chắn | không phải lỗi |
| Cổng 1122 trả **000** | chưa bật Dịch vụ web trong app | Cài đặt → Dịch vụ web → bật, giữ màn hình |
| WS đóng ngay, không event | nguồn chưa có trong DB | chạy lại với `--save` (debug tra DB, không đọc file) |

## D. Đối chiếu DB máy với file JSON (đây là chỗ hay báo nhầm nhất)

```
GET /getBookSources  ->  200, 986 141 B, 33 nguon   (doc danh sach, phai nam ["data"] neu GET /getBookSource)
```

- `GET /getBookSource?url=<tag>` trả `{"data":{...}}` — **phải đọc `["data"]`**, đọc trực tiếp ra `None` mọi trường.
- App **bơm thêm 3 khoá** khi lưu: `ruleContent.themeAware = false`, top-level `customButton`, `eventListener`
  ⇒ DB **24** khoá so với file **22**. So nguyên `dict == dict` sẽ **báo khác giả**.
- Cách đúng: so **từng chuỗi rule** (`ruleContent.content`, `ruleBookInfo`, `ruleToc`, `ruleSearch`, `ruleExplore`)
  + độ dài `bookSourceComment` + `bookUrlPattern` + `searchUrl` + `lastUpdateTime`, hoặc tính md5 từng chuỗi.
  Đã áp dụng: `ruleContent.content` **1 453 ký tự / md5 6970411989fa**, giống hệt.
- Sau khi ghi DB, **app cache danh sách nguồn trong bộ nhớ** ⇒ force-close app rồi mở lại mới thấy đổi ở UI.
  Debug WS đọc DB trực tiếp nên thấy ngay.

## E. Push Unicode

**Bắt buộc dùng Node/Python, không dùng PowerShell 5.1** — `ConvertTo-Json` + `GetBytes` gây **mã hoá kép**
(`Mới` → `MÃ¡Â»Âi`). UTF-8 có dấu đi qua Caddy + quick tunnel **nguyên vẹn** (đo với comment nguồn có chữ Hán).

## F. Fixture: thứ nên làm mà ta đang trễ

Hiện mọi HTML đo được (`/tmp/bk_*.html`, `/tmp/fc2.html`, `/tmp/fcat.html`, `/tmp/fs.html`, `/tmp/fx-e*.log`) nằm ngoài
sandbox tạm và **sẽ mất**. Học `cloudmantou/xiangseSkill` (`tools/verification/*simulate.json`, 212 368 B): lưu kết quả
đã đo thành file nhỏ trong `.qoder/sources/fixtures/<nguon>/` để lượt sau đối chiếu **không cần bật cầu nối**.
