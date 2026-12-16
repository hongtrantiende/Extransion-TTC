# Bảng vá hiện trạng — 163.223.210.128 (Cá Mê Phim)

Mình soi từ phía client: response header của trang chủ, JSON của mấy endpoint công khai, và ba file JS mà trang tự phát (`site-nav.js`, `viewer.js`, `avatar.js`). Mọi số trong bảng dưới là thứ đọc được thật, không suy diễn. Mỗi lỗi có ba dòng: **hiện trạng** (đo được gì), **vá** (sửa đúng chỗ nào, code ra sao), **kết quả** (vá xong thì khác gì).

Mức độ: `NGHIÊM TRỌNG` = mất nội dung hoặc mất tài khoản được ngay; `CAO` = cào hàng loạt được; `TRUNG BÌNH` = tiếp tay cho hai mức trên; `THẤP` = vệ sinh.

## Bảng tóm tắt

| # | Lỗi | Mức | Vá gọn | Kết quả |
|---|---|---|---|---|
| A1 | Không có TLS, chạy HTTP trần trên IP | NGHIÊM TRỌNG | domain + certbot + redirect 301 | cookie `Secure` bật được, hết bị nghe lén phiên |
| A2 | `Access-Control-Allow-Origin: *` trên toàn bộ `/api/*` | NGHIÊM TRỌNG | bỏ `*`, chỉ cho origin của mình, thu gọn method | trang lạ không gọi API hộ người dùng được nữa |
| A3 | Preflight cho phép `PUT, DELETE` và header `x-token, x-worker-token, x-preview, x-filename` | CAO | cắt method còn `GET,POST,OPTIONS`, xoá header không dùng | thu nhỏ mặt tấn công CORS |
| C1 | `canPlayEpisode()` quyết định quyền xem **ở client** | NGHIÊM TRỌNG | chuyển quyết định về `/prepare/`, `/hls/`, `/key` | tập khoá bị server từ chối, không phải chỉ bị UI ẩn |
| C2 | `/hls/{sid}/{idx}/index.m3u8` là đường dẫn ghép được từ `sid` công khai | NGHIÊM TRỌNG | URL ký + hết hạn, playlist sinh động | link chép đi nơi khác chết sau 2 phút |
| C3 | `/api/export/{sid}/{epIdx}` — server tự dựng file cho tải | NGHIÊM TRỌNG | khoá lại, hoặc gate VIP + quota + file mã hoá | mất con đường tắt bypass mọi lớp chống cào |
| B1 | `/api/bootstrap` trả full `publishedIds` + `hlsBaseUrl` + cấu hình phân quyền cho khách | CAO | bỏ `hlsBaseUrl`, chỉ trả `access` sau khi login | khách không còn bản đồ thư viện |
| B2 | `/api/home`, `/api/catalog`, `/api/rankings` mở, trả `total` + toàn bộ `series_id` | CAO | require session, khách nhận shelf cache, sid làm mờ theo phiên | một vòng `for` không còn lấy được cả thư viện |
| B3 | `/api/catalog?page=999` vẫn trả nguyên danh sách page 1 | TRUNG BÌNH | validate `page`, trả 400 | vòng lặp cào đụng trần và lộ mặt |
| B4 | `/api/search?q=a` mở, trả `total` và `hasMore` | TRUNG BÌNH | auth + trần 20 kết quả + bỏ `total` | không dò được quy mô và không vét theo từ khoá |
| D1 | `localStorage.removeItem('hg_admin_token')` còn trong code | CAO | xác nhận không API nào nhận token đó, xoá sạch dấu vết | đóng nguy cơ admin token tĩnh bị tái sử dụng |
| C4 | Không thấy dấu hiệu rate limit | CAO | `limit_req` hai tầng + quota theo tài khoản | cào cả thư viện bị đứt giữa chừng |
| A4 | `Server: nginx/1.24.0 (Ubuntu)` | THẤP | `server_tokens off` | hết tặng thông tin cho việc chọn exploit |
| A5 | Header bảo mật bị set trùng hai lần | THẤP | chọn một chỗ (nginx), xoá ở app | response sạch, dễ audit |
| A6 | Thiếu CSP, HSTS, Permissions-Policy | TRUNG BÌNH | thêm `add_header` | giảm thiệt hại nếu dính XSS |
| D2 | `state.playToken` chỉ là bộ đếm huỷ callback, không phải token bảo mật | THẤP | đổi tên biến, đừng coi nó là chốt chặn | tránh hiểu nhầm khi review code |

---

## A. Tầng hạ tầng và header

### A1 — Không có TLS

**Hiện trạng.** `curl -I http://163.223.210.128/` → `HTTP/1.1 200 OK`, không có redirect sang HTTPS, site chỉ nghe cổng 80. Toàn bộ cookie phiên, mật khẩu lúc đăng ký, và link media đều đi trần.

**Vá.**

```nginx
server {
    listen 80;
    server_name phim.example.com;
    return 301 https://$host$request_uri;
}
server {
    listen 443 ssl http2;
    server_name phim.example.com;
    ssl_certificate     /etc/letsencrypt/live/phim.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/phim.example.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
}
```

Cần một domain — IP trần không xin được cert. Sau đó đổi cookie thành `Secure`:

```js
res.cookie('sid', token, { httpOnly: true, secure: true, sameSite: 'lax', maxAge: 7*24*3600*1000 });
```

**Kết quả.** Ai cùng mạng WiFi không chép được phiên của người xem. Cookie có cờ `Secure` nên không bao giờ rơi xuống HTTP. Đây là điều kiện tiên quyết cho mọi vá về token ở dưới — chưa có TLS thì ký URL cũng chỉ là trang trí.

### A2 — CORS mở toang trên toàn bộ API

**Hiện trạng.** Đây là lỗi nặng nhất mình thấy, và nó không hiện ra nếu chỉ nhìn Network tab lúc dùng web bình thường — phải gửi preflight mới thấy:

```
OPTIONS /api/home   Origin: https://evil.test   Access-Control-Request-Method: GET
-> 204
   Access-Control-Allow-Origin: *
   Access-Control-Allow-Headers: content-type,x-token,x-worker-token,x-preview,x-filename
   Access-Control-Allow-Methods: GET,HEAD,POST,PUT,DELETE,OPTIONS
```

Và GET thường cũng mang `Access-Control-Allow-Origin: *`:

```
GET /api/home -> 200, Access-Control-Allow-Origin: *, Cache-Control: no-store
```

Nghĩa là **bất kỳ trang web nào** cũng có thể mở `fetch('http://163.223.210.128/api/home')` từ trình duyệt của người xem và **đọc được response**. Với `/api/auth/me`, `/api/auth/library` thì điều đó có nghĩa một trang lạ có thể đọc dữ liệu tài khoản của người đang đăng nhập, miễn là auth đi bằng cookie.

**Vá.** Trong nginx, thay block CORS hiện tại bằng:

```nginx
map $http_origin $cors_origin {
    default "";
    "https://phim.example.com" $http_origin;
}

location /api/ {
    if ($request_method = OPTIONS) {
        add_header Access-Control-Allow-Origin  $cors_origin always;
        add_header Access-Control-Allow-Credentials "true" always;
        add_header Access-Control-Allow-Methods "GET,POST,OPTIONS" always;
        add_header Access-Control-Allow-Headers "content-type" always;
        add_header Access-Control-Max-Age 600 always;
        add_header Content-Length 0;
        return 204;
    }
    add_header Access-Control-Allow-Origin $cors_origin always;
    add_header Vary Origin always;
    proxy_pass http://127.0.0.1:8080;
}
```

Web chỉ có một origin thì thật ra **không cần CORS luôn** — xoá trắng ba header `Access-Control-Allow-*` là gọn nhất và an toàn nhất. Chỉ giữ lại khi bạn thật sự có subdomain CDN riêng.

**Kết quả.** `fetch` từ `evil.test` nhận response nhưng trình duyệt **chặn không cho đọc**. Trả lại đúng mô hình cùng-origin mà `viewer.js` đang giả định (`credentials: 'same-origin'`).

### A3 — Preflight cho phép `PUT`, `DELETE` và bốn header lạ

**Hiện trạng.** `Access-Control-Allow-Methods: GET,HEAD,POST,PUT,DELETE,OPTIONS` trong khi client chỉ dùng `GET` và `POST`. `Access-Control-Allow-Headers` liệt kê `x-token`, `x-worker-token`, `x-preview`, `x-filename` — cả bốn chuỗi này **không xuất hiện lần nào** trong `viewer.js`, `site-nav.js`, `avatar.js`.

Bốn header đó cộng với chữ `worker` gợi ý code này từng chạy sau một Cloudflare Worker hoặc một hệ khác, và cấu hình nginx được chép nguyên xi sang. Nếu backend thật sự còn nhánh nào đọc `x-token` hay `x-preview` thì đó là cửa hậu cần soi ngay.

**Vá.** Cắt method còn đúng những gì client gọi. Rồi grep backend:

```bash
grep -rn "x-token\|x-worker-token\|x-preview\|x-filename" src/ app/ --include='*.*' -i
```

Nhánh nào đọc `x-preview` mà bỏ qua kiểm tra quyền thì xoá hoặc buộc auth. Nhánh nào đọc `x-token` thì thay bằng cookie `HttpOnly` rồi xoá header khỏi allow-list.

**Kết quả.** Mặt tấn công CORS thu từ 6 method xuống 3, và bạn biết chắc có hay không một đường "xem trước" không kiểm quyền. Nếu có, đó là lỗi nặng hơn cả A2.

### A4 — Lộ phiên bản nginx

**Hiện trạng.** `Server: nginx/1.24.0 (Ubuntu)` trên mọi response, kể cả response 404 JSON.

**Vá.**

```nginx
http {
    server_tokens off;
}
```

**Kết quả.** Header còn `Server: nginx`. Không chặn được ai, nhưng đỡ tặng không thông tin để người ta lọc CVE theo phiên bản.

### A5 — Header bảo mật bị set trùng

**Hiện trạng.** Trong một response có hai lần `X-Content-Type-Options: nosniff`, hai lần `Referrer-Policy`, hai lần `X-Frame-Options`, hai lần `Vary: Accept-Encoding`. Thứ tự xen kẽ cho thấy một bộ được app thêm, một bộ được nginx thêm:

```
Vary: Accept-Encoding
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
Referrer-Policy: strict-origin-when-cross-origin
ETag: W/"e25c-d96a27b32c"
Cache-Control: no-cache
Vary: Accept-Encoding            <- lặp
X-Content-Type-Options: nosniff  <- lặp
Referrer-Policy: ...             <- lặp
X-Frame-Options: SAMEORIGIN      <- lặp
```

**Vá.** Xoá toàn bộ chỗ set header trong app, để một mình nginx lo:

```nginx
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
```

Lưu ý `add_header` của nginx **không kế thừa** vào `location` nếu trong `location` có bất kỳ `add_header` nào khác — nên gom hết vào một chỗ, hoặc dùng `include headers.conf;` ở mọi `location` cần nó.

**Kết quả.** Mỗi header đúng một lần. Quan trọng hơn: từ giờ đọc response là biết chính xác tầng nào đang set gì, không phải đoán.

### A6 — Thiếu CSP, HSTS, Permissions-Policy

**Hiện trạng.** Không có `Content-Security-Policy`, không có `Strict-Transport-Security`, không có `Permissions-Policy`. Trang thì có script inline trong `<head>` (đoạn đọc `localStorage.getItem('hg_theme')`), nên đây là chỗ XSS sẽ có đất sống nếu một ngày comment hay tên phim được render không escape.

**Vá.**

```nginx
add_header Permissions-Policy "geolocation=(), microphone=(), camera=(), payment=(), interest-cohort=()" always;
add_header Content-Security-Policy "default-src 'self'; img-src 'self' data: https:; media-src 'self' blob:; connect-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'" always;
```

Muốn bỏ `'unsafe-inline'` thì chuyển đoạn script theme ra `/theme.js` rồi dùng nonce:

```nginx
# sinh nonce mỗi request (cần njs hoặc Lua), rồi:
add_header Content-Security-Policy "... script-src 'self' 'nonce-$nonce'";
```

**Kết quả.** Một comment chứa `<script>` không còn tự chạy. `media-src 'self' blob:` vẫn để `hls.js` chạy bình thường vì nó dùng MSE blob. Thêm CSP là vá rẻ mà chặn được cả một lớp lỗi.

---

## B. API đang phát không bản đồ thư viện

### B1 — `/api/bootstrap` trả mọi thứ cho khách

**Hiện trạng.** Không cần đăng nhập:

```
GET /api/bootstrap -> 200, 823 B
{"categories":[...],
 "publishedIds":["7713217833299102744","7713902133153631257","7713964856067492926",
                 "7708746364141718552","7712033187060255768","7711686067681758270",
                 "7714305992992754713"],
 "dubbing":{"origVolume":0.12,"hlsBaseUrl":"/hls"},
 "isAdmin":false,"tokenAuthed":false,"tier":"guest","user":null,
 "access":{"allowRegistration":true,"guestFreeEpisodes":3,"freeEpisodes":10,...}}
```

Ba thứ đáng giá trong đó: **danh sách đầy đủ 7 `sid`** đang published, **`hlsBaseUrl`** để ghép đường media, và **`guestFreeEpisodes: 3`** tức là số tập server đang chịu phát cho khách.

**Vá.** Cắt response theo trạng thái đăng nhập:

```js
function bootstrapPayload(user) {
  const base = { categories: CATEGORIES, dubbing: { origVolume: 0.12 } };   // không còn hlsBaseUrl
  if (!user) return { ...base, tier: 'guest', user: null, access: { allowRegistration: ALLOW_REG } };
  return {
    ...base, tier: user.tier, user: publicUser(user),
    publishedIds: idsVisibleTo(user),                 // chỉ trả khi đã login
    access: { freeEpisodes: ACCESS.freeEpisodes, vipPriceText: ACCESS.vipPriceText }
  };
}
```

`hlsBaseUrl` xoá hẳn khỏi API: client không cần biết, và nếu cần thì hardcode `/hls` trong `viewer.js`. Con số `guestFreeEpisodes` cũng không nên phát xuống — client chỉ cần biết "tập này khoá", không cần biết "khách được mấy tập".

**Kết quả.** Khách chưa login không còn cầm trong tay danh sách `sid`. Bước đầu tiên của mọi máy cào (lấy danh sách id) phải trả giá bằng việc tạo tài khoản, và tài khoản thì bị quota ở C4.

### B2 — `/api/home`, `/api/catalog`, `/api/rankings` mở hoàn toàn

**Hiện trạng.**

```
GET /api/home       -> 200, 25 437 B, {"total":7,"publishedIds":[...7 sid...],"hero":[{series_id,title,description,cover}...]}
GET /api/catalog?page=1 -> 200, 6 558 B, {"success":true,"results":[7 item],"page":1,"total":7,"totalPages":1,"genres":17}
GET /api/rankings   -> 200, 2 368 B, {"ok":true,"hot":[{"rank":1,"sid":"7713217833299102744","value":21,...}]}
GET /api/search?q=a -> 200, {"success":true,"q":"a","page":1,"total":0,"results":[],"hasMore":false}
```

Ba endpoint cùng phát một thứ: `series_id` thật, kèm tiêu đề, mô tả, đường cover. `total: 7` và `totalPages: 1` nói luôn quy mô thư viện, `genres: 17` nói luôn số thể loại để vét theo.

Thêm một chi tiết: hai envelope khác nhau — `/api/home` và `/api/catalog` trả `success`, còn `/api/rankings` trả `ok`. Không phải lỗi bảo mật nhưng là dấu hiệu mấy endpoint này được viết ở các thời điểm khác nhau và chưa ai rà lại mặt cắt quyền.

**Vá.**

```nginx
# khách chưa login: chỉ một trang chủ render sẵn, cache 5 phút, không có API để lật
location = /api/home {
    limit_req zone=api burst=5 nodelay;
    proxy_pass http://127.0.0.1:8080;
}
location /api/catalog { auth_request /_auth; proxy_pass http://127.0.0.1:8080; }
location /api/rankings { auth_request /_auth; proxy_pass http://127.0.0.1:8080; }
location /api/search  { auth_request /_auth; limit_req zone=api burst=3 nodelay; proxy_pass http://127.0.0.1:8080; }

location = /_auth { internal; proxy_pass http://127.0.0.1:8080/_session; proxy_pass_request_body off; }
```

Và ở app, đổi `series_id` công khai thành id mờ theo phiên:

```js
const blur = (sid, sess) =>
  crypto.createHmac('sha256', SESS_SECRET).update(`${sid}|${sess}`).digest('base64url').slice(0, 10);
// mọi response trả blur(sid, req.sessionId); mọi request nhận lại thì unblur và kiểm tra phiên
```

Bỏ `total` và `totalPages`, thay bằng cursor:

```json
{ "results": [ ... ], "next": "eyJvZmZzZXQiOjIwfQ", "genres": [...] }
```

**Kết quả.** Khách lạ chỉ thấy đúng cái kệ đã cache, không có gì để lật trang. Tài khoản đăng nhập rồi thì thấy id mờ — chép id đó sang phiên khác là vô nghĩa, nên không dựng được danh sách dùng lại nhiều lần. Không còn `total` thì không ai biết thư viện có bao nhiêu phim để mà lên kế hoạch cào.

### B3 — `page` không được validate

**Hiện trạng.** `GET /api/catalog?page=999` → `200`, `6 558 B`, trả **nguyên danh sách của page 1**. Server không phàn nàn, không trả rỗng.

Hai hệ quả: một là vòng lặp cào `for page in 1..10000` không bao giờ gặp điều kiện dừng tự nhiên, nên nó chạy mãi và không tự lộ; hai là bạn mất luôn một tín hiệu phát hiện miễn phí — request `page` vượt trần gần như chắc chắn là máy, không phải người.

**Vá.**

```js
const page = Number(req.query.page);
if (!Number.isInteger(page) || page < 1 || page > totalPages) {
  return res.status(400).json({ error: 'bad_page' });
}
```

Cộng một luật ở nginx để chặn vòng lặp:

```nginx
location /api/catalog {
    limit_req zone=api burst=5 nodelay;
    if ($arg_page ~ "^[0-9]{4,}$") { return 400; }   # page 4 chữ số trở lên: không phải người
    proxy_pass http://127.0.0.1:8080;
}
```

**Kết quả.** Máy cào đụng trần ngay ở lần lật đầu tiên và ăn 400, log của bạn có một dòng rõ ràng để tự động hoá việc chặn IP.

### B4 — `/api/search` cho dò quy mô

**Hiện trạng.** `q=a` trả `total: 0`, `hasMore: false`. Endpoint mở, không auth, và trả số đếm. Với một ký tự, người ta dò được thư viện có bao nhiêu phim bắt đầu bằng chữ đó — một chữ cái một request, vài chục request là phác xong toàn bộ kho.

**Vá.** Auth bắt buộc (như B2), trần 20 kết quả, bỏ `total`, và chỉ nhận `q` dài từ 2 ký tự:

```js
const q = String(req.query.q || '').trim().slice(0, 60);
if (q.length < 2) return res.status(400).json({ error: 'q_too_short' });
const results = await search(q, { limit: 20, cursor: req.query.next });
return res.json({ results: results.rows.map(publicItem), next: results.next });   // không có total
```

Thêm `limit_req` riêng cho search vì đây là endpoint dễ bị vét nhất:

```nginx
limit_req_zone $binary_remote_addr zone=search:10m rate=10r/m;
location /api/search { limit_req zone=search burst=3 nodelay; ... }
```

**Kết quả.** Không còn cách nào đếm được thư viện qua ô tìm kiếm, và một phiên vét theo bảng chữ cái sẽ ăn 429 sau vài request.

---

## C. Media và phân quyền

### C1 — Quyền xem tập đang được quyết định trong trình duyệt

**Hiện trạng.** Trong `viewer.js`:

```js
const acc = state.access || {};
if (tier === 'guest') {
  const lim = Number(acc.guestFreeEpisodes ?? 3);
  if (lim < 0 || idx <= lim) return { allowed: true, tier, limit: lim };
  return { allowed: false, tier, limit: lim, ... };
}
```

`state.access` chính là cái object mà `/api/bootstrap` phát xuống (B1). Nghĩa là con số "khách được 3 tập" nằm trong tay client, và hàm quyết định `allowed` cũng chạy ở client. UI làm theo kết quả đó.

Mình **không** thử gọi `/api/series/{sid}/prepare/{idx}` cho tập 4 vì đó là tác vụ ghi và sẽ bắt server encode thật — không nên làm trên máy đang chạy. Nên chỗ này mình để ở dạng cần bạn tự xác nhận, nhưng cấu trúc code thì đã nói khá rõ: nếu `/prepare/` và `/hls/` không tự hỏi lại quyền thì tập khoá vẫn phát được cho bất kỳ ai biết `sid` và `idx`.

**Vá.** Viết một hàm duy nhất và gọi nó ở **cả ba** chỗ chạm nội dung:

```js
async function assertCanPlay(req, sid, epIdx) {
  const s = await db.series(sid);
  if (!s || !s.published) throw http(404);                 // 404, không phải 403: đừng xác nhận sid tồn tại

  const user = req.user;
  const limit = user ? (user.tier === 'vip' ? Infinity : ACCESS.freeEpisodes)
                     : ACCESS.guestFreeEpisodes;
  if (epIdx >= limit) {
    audit('deny_play', { uid: user?.id ?? null, sid, epIdx, ip: req.ip, ua: req.get('user-agent') });
    throw http(403, { code: 'episode_locked' });
  }
}

app.post('/api/series/:sid/prepare/:idx', requireSession, wrap(async (req, res) => {
  await assertCanPlay(req, req.params.sid, Number(req.params.idx));
  // ... phần cũ
}));
app.get('/hls/:sid/:idx/index.m3u8', wrap(async (req, res) => {
  await assertCanPlay(req, req.params.sid, Number(req.params.idx));
  // ...
}));
app.get('/api/key/:sid', wrap(async (req, res) => {
  await assertCanPlay(req, req.params.sid, req.session.epIdx);
  // ...
}));
```

Xoá `guestFreeEpisodes` khỏi payload bootstrap (B1), và đổi hàm ở client thành chỉ đọc cờ `locked` mà server gửi xuống theo từng tập.

**Kết quả.** Sửa `state.access.guestFreeEpisodes = 99` trong console không còn tác dụng gì. Tập khoá trả 403 ở tầng HTTP, và mỗi lần từ chối là một dòng `audit` có uid + ip — chính là dữ liệu bạn cần để phát hiện ai đang dò.

### C2 — Đường media ghép được từ dữ liệu công khai

**Hiện trạng.** Trong `viewer.js`:

```js
function buildHlsUrl(sid, idx) {
  const base = String(state.hlsBaseUrl || '/hls').replace(/\/+$/, '');
  return `${base}/${sid}/${idx}/index.m3u8`;
}
```

`hlsBaseUrl` là `/hls` (lấy từ `/api/bootstrap`), `sid` là 7 cái id 19 chữ số (cũng từ bootstrap), `idx` là số tập. Ghép lại: `/hls/7713217833299102744/0/index.m3u8`.

Mình thử một cái:

```
GET /hls/7713217833299102744/0/index.m3u8 -> 404 {"error":"not_found"}
```

404 chứ không phải 403, và body là JSON của app chứ không phải trang lỗi nginx — tức `/hls/` được proxy vào app, đây là **tin tốt** vì app có thể tự kiểm quyền ở đó (C1). Lý do 404 nhiều khả năng là tập này chưa được `prepare`, nên file chưa sinh ra.

Nhưng điều đó dẫn tới rủi ro thật: **một khi đã prepare thì đường dẫn đó cố định và đoán được**. Ai prepare trước, người sau chỉ cần ghép đúng URL. Và `sid` thì đang phát công khai ở ba endpoint.

**Vá.** Phát URL có chữ ký và hết hạn, ký cho cả playlist lẫn segment:

```nginx
map "" $media_secret { default "THAY-BANG-32-KY-TU-NGAU-NHIEN"; }

location /hls/ {
    secure_link $arg_e,$arg_h;
    secure_link_md5 "$secure_link_expires$uri$remote_addr $media_secret";
    if ($secure_link = "") { return 403; }   # chữ ký sai
    if ($secure_link = "0") { return 410; }  # hết hạn
    proxy_pass http://127.0.0.1:8080;        # giữ nguyên proxy vào app như hiện tại
}
```

```js
function signedMediaUrl(uri, ip, ttl = 120) {
  const exp = Math.floor(Date.now() / 1000) + ttl;
  const h = crypto.createHash('md5')
    .update(`${exp}${uri}${ip} ${process.env.MEDIA_SECRET}`)
    .digest('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  return `${uri}?e=${exp}&h=${h}`;
}
```

Và playlist phải do app sinh động để ký luôn từng segment, chứ không trả file tĩnh:

```js
app.get('/hls/:sid/:idx/index.m3u8', wrap(async (req, res) => {
  await assertCanPlay(req, req.params.sid, Number(req.params.idx));
  const segs = await readSegmentsFromDisk(dirOf(req.params));
  res.type('application/vnd.apple.mpegurl')
     .set('Cache-Control', 'no-store, private')
     .send(renderPlaylist(segs, s => signedMediaUrl(s, req.ip, 600)));
}));
```

TTL: playlist 120 giây, segment 600 giây. Nếu người xem qua 4G bị 410 oan thì bỏ `$remote_addr` khỏi chuỗi ký và rút TTL playlist xuống 60 giây.

**Kết quả.** Ghép tay `/hls/{sid}/{idx}/index.m3u8` nhận 403. Link chép từ DevTools sang máy khác chết trong 2 phút. Và vì playlist sinh động, bạn mở luôn được đường cho Vá watermark theo phiên ở dưới.

### C3 — `/api/export` là con đường tắt vượt qua mọi thứ

**Hiện trạng.** Trong `viewer.js`:

```js
const res = await api(`/api/export/${dlState.sid}/${dlState.epIdx}`, {
  method: 'POST', body: JSON.stringify(payload)
});
const exportId = res.exportId;
// rồi poll:
const st = await api(`/api/export/status/${exportId}`);
```

Kèm các thuộc tính UI `data-dl-quality`, `data-dl-mix`, `data-dl-tone`, `data-dl-ccsize` — tức là có cả một màn hình chọn chất lượng và trộn âm thanh trước khi tải. Server đang tự dựng file cho người dùng tải về.

Mình không gọi thử endpoint này vì nó là tác vụ ghi và tốn CPU máy bạn. Nhưng về mặt thiết kế thì đây là chỗ hở lớn nhất sau C1: mọi công sức ký URL và mã hoá segment ở C2 trở nên vô nghĩa khi có một nút "tải file".

**Vá.** Nếu tính năng tải là chủ đích kinh doanh (VIP được tải) thì giữ, nhưng phải bọc đủ bốn lớp:

```js
app.post('/api/export/:sid/:epIdx', requireUser, wrap(async (req, res) => {
  if (req.user.tier !== 'vip') throw http(403, { code: 'export_vip_only' });

  const used = await quota.incr(`export:${req.user.id}`, 1, 86400);
  if (used > 3) throw http(429, { code: 'export_quota' });        // 3 lượt / ngày

  await assertCanPlay(req, req.params.sid, Number(req.params.epIdx));

  const job = await queueExport({ ...req.body, uid: req.user.id, ip: req.ip });
  audit('export', { uid: req.user.id, sid: req.params.sid, epIdx: req.params.epIdx, job: job.id });
  res.json({ exportId: job.id });
}));
```

File xuất ra phải là **file đã mã hoá**, không phải MP4 trần, và link tải cũng ký + hết hạn như C2:

```js
app.get('/api/export/status/:id', requireUser, wrap(async (req, res) => {
  const st = await exportStore.get(req.params.id);
  if (st.uid !== req.user.id) throw http(404);                    // không cho dò exportId của người khác
  res.json({ job: { progress: st.progress },
             readyUrl: st.done ? signedMediaUrl(`/dl/${st.file}`, req.ip, 300) : null });
}));
```

Nếu tính năng tải **không** phải chủ đích (chỉ là code thừa từ hệ trước) thì xoá cả hai route, xoá nút tải trong UI, và xoá luôn nhánh serve `/dl/`.

**Kết quả.** Không còn đường nào lấy được file hoàn chỉnh trong một request. Mỗi lượt tải gắn với một uid, có quota ngày, và link tải chết sau 5 phút nên không chia sẻ được.

### C4 — Chưa thấy dấu hiệu rate limit

**Hiện trạng.** Mình không spam nên chưa khẳng định được là không có. Nhưng hai dấu hiệu nghiêng về phía chưa có: response không mang header kiểu `X-RateLimit-*` hay `Retry-After`, và `/api/catalog?page=999` được phục vụ bình thường không phàn nàn (B3). Bốn endpoint `/api/home`, `/api/catalog`, `/api/search`, `/api/rankings` đều trả 200 cho request không auth.

**Vá.**

```nginx
limit_req_zone  $binary_remote_addr zone=api:10m   rate=2r/s;
limit_req_zone  $binary_remote_addr zone=prep:10m  rate=1r/m;
limit_req_zone  $binary_remote_addr zone=export:10m rate=3r/h;
limit_req_zone  $binary_remote_addr zone=hls:10m   rate=25r/s;
limit_conn_zone $binary_remote_addr zone=conn:10m;

location /api/   { limit_req zone=api    burst=5  nodelay; limit_conn conn 4; }
location ~ ^/api/series/[^/]+/prepare/ { limit_req zone=prep burst=2 nodelay; }
location /api/export/ { limit_req zone=export burst=1 nodelay; }
location /hls/   { limit_req zone=hls    burst=40 nodelay; limit_conn conn 4; }
```

`prepare` chỉ 1 lần/phút vì nó là tác vụ encode — hiện tại một vòng lặp gọi `/prepare/` cho 7 phim × 40 tập là 280 job encode, đủ để làm sập máy.

Tầng app, đếm bằng Redis cửa sổ trượt:

```js
// mỗi request chạm nội dung đều đi qua đây
const distinct = await redis.sadd(`sids:${uid}:${bucket5min}`, sid);
const n = await redis.scard(`sids:${uid}:${bucket5min}`);
if (n > 12) { await flagScrape(uid, 'distinct_sid', n); throw http(429, { code: 'slow_down' }); }
```

```
tài khoản / 5 phút : distinct sid > 12   -> cờ scrape, 429
tài khoản / 1 giờ  : prepare      > 40   -> khoá tạm 15 phút
tài khoản / 24 giờ : export       > 3    -> khoá, báo người trực
IP      / 5 phút   : distinct sid > 25   -> chặn IP 1 giờ
```

**Bẫy mật** — vá rẻ nhất trong cả danh sách này: nhét vào DB vài `sid` giả không có trên đĩa, không bao giờ hiện trong UI. Bất kỳ request nào tới `/hls/{sid_giả}/` hoặc `/api/series/{sid_giả}/prepare/` thì đó chắc chắn là máy đang duyệt tuần tự qua `publishedIds`:

```js
if (HONEYPOT_SIDS.has(sid)) { await banBoth(req.user?.id, req.ip, 'honeypot'); throw http(404); }
```

**Kết quả.** Một tài khoản chỉ chạm được ~12 phim trong 5 phút trước khi ăn 429, tức cào 7 phim hiện tại thì được, cào khi thư viện lên 700 phim thì mất nhiều ngày và liên tục bị đứt. Chạm bẫy mật là khoá ngay không cần ngưỡng. `prepare` bị giới hạn 1/phút nên không ai dựng được 280 job encode trong một phút nữa.

---

## D. Phía client

### D1 — Dấu vết admin token trong localStorage

**Hiện trạng.** Dòng này nằm ngay trước hàm `api()` trong `viewer.js`:

```js
try { localStorage.removeItem('hg_admin_token'); } catch {}
```

Nghĩa là từng có một phiên bản lưu admin token vào localStorage, và bản hiện tại đang dọn nó đi. Việc dọn ở client là tốt, nhưng nó đặt ra đúng một câu hỏi phải trả lời ở phía server: **còn nhánh nào đọc `hg_admin_token` không, và nếu có thì token đó là gì?**

**Vá.** Grep backend và cấu hình nginx:

```bash
grep -rn "hg_admin_token\|admin_token\|x-token" . --include='*.js' --include='*.ts' --include='*.py' --include='*.conf' -i
```

Ba trường hợp:
- Không còn chỗ nào đọc → xoá luôn dòng `removeItem` cho sạch, việc đã xong.
- Còn chỗ đọc và token là **chuỗi cố định** trong code hoặc trong file env → đây là lỗi nghiêm trọng nhất trong cả bảng, đổi ngay sang session có phân quyền, thu hồi token cũ, và rà log xem đã ai dùng nó chưa.
- Còn chỗ đọc và token là JWT ngắn hạn → chuyển quyền admin sang cookie `HttpOnly` + cờ `role` kiểm ở server, bỏ hẳn việc client tự giữ token.

Sau đó xoá trắng token quyền cao khỏi mọi thứ JavaScript đọc được:

```js
// không bao giờ: localStorage.setItem('admin', jwt)
// luôn luôn: cookie HttpOnly do server set, client chỉ biết "có hay không" qua /api/auth/me
```

**Kết quả.** Một lỗ XSS (xem A6, hiện chưa có CSP) không còn đường lấy được token quản trị. Và bạn biết chắc chắn có hay không một cửa hậu đang mở.

### D2 — `state.playToken` không phải token bảo mật

**Hiện trạng.** Trong `viewer.js`:

```js
state.playToken += 1;                     // trong teardownPlayer()
if (token !== state.playToken) return;    // trong waitJob callback
```

Đây là bộ đếm thế hệ để huỷ callback của lần phát trước — hoàn toàn hợp lý về mặt code. Mình ghi ra đây chỉ vì cái tên dễ làm người review sau này tưởng nhầm web đã có cơ chế play token thật, rồi bỏ qua C2.

**Vá.** Đổi tên thành `playGeneration` hoặc `playSeq`. Nếu muốn có play token thật thì nó phải do **server** phát mỗi lần `prepare` và phải được kiểm ở `/hls/`:

```js
// server: mỗi lần prepare thành công
const playToken = crypto.randomBytes(16).toString('hex');
await redis.setex(`play:${uid}`, 3600, playToken);   // một tài khoản một luồng
return res.json({ job, playToken });

// server: khi phát playlist
if (req.get('x-play-token') !== await redis.get(`play:${req.user.id}`)) throw http(403);
```

**Kết quả.** Hết nhầm lẫn khi đọc code. Và nếu làm luôn phần server thì được thêm luật "một tài khoản một luồng phát cùng lúc" — mỗi lần bấm phát ở máy khác là máy cũ chết, chặn cảnh một nick VIP phát cho cả phòng.

---

## Thứ tự làm

Ngày 1: A2 + A3 (CORS — sửa một block nginx, hết được lỗi nặng nhất mà không đụng code), A4, A5.
Ngày 2: A1 (domain + certbot) rồi A6. Chưa có TLS thì đừng làm C2, vì link ký vẫn đi trần.
Ngày 3: C1 + B1 (một hàm `assertCanPlay`, cắt payload bootstrap). Từ đây tập khoá thật sự khoá.
Ngày 4: C4 (`limit_req` + quota + bẫy mật). Chặn được cào hàng loạt.
Ngày 5–6: C2 (ký URL + playlist động).
Ngày 7: B2 + B3 + B4 (auth cho catalog/search/rankings, id mờ, cursor, validate page).
Sau đó: C3 (quyết định giữ hay xoá export) và D1 (grep admin token — việc này nên làm **ngay hôm nay** dù chỉ mất 5 phút, vì nếu có cửa hậu thì mọi vá khác đều vô nghĩa).

Mức khó cào cao hơn nữa — AES-128 cho segment, DRM, watermark theo phiên — chỉ đáng làm sau khi xong bảy ngày trên, và mình để ở file riêng.

---

## Giới hạn của bảng này

Toàn bộ những gì ở trên suy ra từ **phía client**: response header, JSON của endpoint công khai, và ba file JS mà trang tự phát. Tương đương với những gì bạn thấy được khi mở F12 và bấm qua các màn hình — không hơn.

Nên có mấy chỗ mình **không** xác nhận được và đã ghi rõ là cần bạn tự kiểm tra trên server:

- `/api/series/{sid}/prepare/{idx}` có tự kiểm quyền hay không (C1). Mình không gọi thử vì đó là tác vụ ghi, sẽ bắt máy bạn encode thật.
- `/api/export/...` có gate VIP và quota hay không (C3). Cùng lý do.
- Một tập **đã prepare rồi** thì `/hls/{sid}/{idx}/index.m3u8` có đòi session không (C2). Muốn biết thì mở một tập hợp lệ trong trình duyệt, chép URL m3u8, rồi mở URL đó trong tab ẩn danh không cookie.
- Còn nhánh nào đọc `hg_admin_token` hay `x-token` không (D1, A3). Cái này chỉ grep được trên máy chủ.
- Có rate limit tầng app hay chưa (C4). Mình không spam để thử.
- Cờ của cookie phiên (`HttpOnly`, `SameSite`). Chỉ thấy được sau khi đăng nhập, mà mình không có tài khoản.

Sáu mục đó là phần còn thiếu. Bạn tự chạy được hết bằng lệnh có sẵn trong file, hoặc nếu bạn muốn thì cấp cho mình một tài khoản khách và cho phép gọi thử `/prepare/` trên một tập — mình sẽ đo nốt và điền vào bảng.
