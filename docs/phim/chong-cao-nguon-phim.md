# Chống cào nguồn phim — các lớp vá, xếp từ rẻ đến đắt

Ghi chú trước khi đọc: file này chỉ nói **cách vá**, không liệt kê lại hiện trạng. Giả định stack đang là nginx đứng trước, player HLS (`hls.js`), nội dung dựng sẵn thành `.m3u8` + segment, có phân hạng khách / thành viên / VIP, và có cả một endpoint export để tải file.

Một câu thẳng để khỏi kỳ vọng sai: **không có bản vá nào làm web phim thành bất khả cào.** Trình duyệt giải mã được thì người ta ghi lại được. Mục tiêu thực tế là ba thứ: (1) mỗi phiên chỉ lấy đúng phần phiên đó được phép xem, (2) link và key chết sau vài phút, (3) cào cả thư viện thì tốn nhiều ngày và bị chặn giữa chừng. Vá 1 đến Vá 6 đạt gần hết ba mục tiêu đó với chi phí khoảng vài ngày công. Vá 7 trở lên là khi nội dung thật sự đáng tiền.

Thứ tự nên làm: Vá 0 → Vá 1 → Vá 3 → Vá 5 → Vá 2 → Vá 4 → Vá 6. Lý do: Vá 1 và Vá 3 chặn được 80% thiệt hại và làm được trong một buổi; Vá 2 tốn công hơn nhưng là thứ khiến file tải về thành rác.

---

## Vá 0 — nền: không có TLS thì mọi token đều vô nghĩa

Token ký đẹp đến đâu mà đi qua HTTP trần thì ai cùng mạng cũng chép được phiên. Cần một domain (IP trần không xin được cert), trỏ về server, rồi certbot.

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

    server_tokens off;                      # đừng quảng cáo phiên bản nginx

    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "geolocation=(), microphone=(), camera=(), payment=()" always;
    add_header Content-Security-Policy "default-src 'self'; img-src 'self' data: https:; media-src 'self' blob:; connect-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; frame-ancestors 'self'" always;
}
```

Hai việc nhỏ ăn kèm: **dọn header trùng**. Nếu một header xuất hiện hai lần trong response thì nó đang được set ở cả app lẫn nginx — chọn một chỗ, tốt nhất là nginx, xoá chỗ còn lại. Và **bật HTTP/2** vì player HLS mở nhiều kết nối segment song song, HTTP/1.1 sẽ nghẽn ở giới hạn 6 kết nối.

CSP ở trên cố tình để `'unsafe-inline'` cho script vì SPA đang có script inline trong `<head>`. Muốn siết thật thì chuyển đoạn script đó ra file riêng rồi dùng nonce; làm sau cũng được, đừng để nó chặn tiến độ của mấy vá kia.

---

## Vá 1 — URL ký và hết hạn cho playlist lẫn segment

Đây là vá có tỉ lệ "công sức trên hiệu quả" cao nhất. Hiện tại đường media là một chuỗi đoán được, nghĩa là ai có một mã phim là suy ra được cả thư viện và tải bằng `curl` không cần trình duyệt. Sau vá này, đường media phải do backend phát ra, có hạn dùng.

### Cách A: `secure_link` có sẵn trong nginx (làm trong một buổi)

```nginx
# secret để ở file riêng, chmod 600, không commit
map "" $hls_secret { default "DOI-SECRET-NAY-DI-32-KY-Tu-ngau-nhien"; }

location /hls/ {
    secure_link $arg_e,$arg_h;
    secure_link_md5 "$secure_link_expires$uri$remote_addr $hls_secret";

    if ($secure_link = "") { return 403; }   # chữ ký sai hoặc thiếu
    if ($secure_link = "0") { return 410; }  # đúng chữ ký nhưng hết hạn

    alias /var/www/hls/;
    add_header Cache-Control "private, no-store" always;
}
```

Backend sinh link (Node):

```js
const crypto = require('crypto');
const SECRET = process.env.HLS_SECRET;

function signedMediaUrl(uri, clientIp, ttlSec = 120) {
  const exp = Math.floor(Date.now() / 1000) + ttlSec;
  const h = crypto.createHash('md5')
    .update(`${exp}${uri}${clientIp} ${SECRET}`)
    .digest('base64')
    .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  return `${uri}?e=${exp}&h=${h}`;
}
```

Ba chi tiết hay bị làm sai:

- **base64 phải đổi sang dạng URL-safe và bỏ dấu `=`**, khớp đúng cái `secure_link` mong đợi.
- **Trói vào `$remote_addr`** thì link chép đi máy khác là chết — rất đáng tiền với web phim. Nhưng mạng di động đổi IP giữa chừng sẽ làm người xem thật bị 410. Nếu bị kêu, đổi `$remote_addr` thành một phần ba đầu của IP (`$addr_prefix` tự dựng bằng `map`/Lua) hoặc bỏ hẳn phần IP và rút TTL xuống 60 giây.
- **TTL đề xuất**: playlist `index.m3u8` là 120 giây, segment là 600 giây. Playlist ngắn vì đó là thứ máy cào cần để dựng lại danh sách; segment dài hơn một chút vì player tải rải rác.

### Cách B: module HMAC thay cho MD5

`secure_link` gốc dùng MD5 và không có nonce. Nếu muốn chữ ký mạnh hơn và chống replay đàng hoàng thì dùng [`nginx-modules/ngx_http_hmac_secure_link_module`](https://github.com/nginx-modules/ngx_http_hmac_secure_link_module) — nó cho phép chọn thuật toán HMAC và luôn kèm timestamp trong thông điệp ký, README của module ghi rõ 60–3600 giây là khoảng expires điển hình. Tên directive khác `secure_link` gốc nên đọc README trước khi chép config, đừng đoán.

### Phần quan trọng nhất: ký cả segment, không chỉ playlist

Chỉ ký `index.m3u8` là vô dụng, vì playlist vẫn liệt kê tên segment trần và tên segment thì đoán được. Có hai đường:

1. **Để playlist tự sinh link đã ký.** Nếu media do nginx phục vụ tĩnh thì dùng cách sau: backend trả `index.m3u8` **động** (không phải file trên đĩa), trong đó mỗi dòng `#EXTINF` đi kèm URI segment đã ký sẵn bằng cùng hàm `signedMediaUrl`. Cách này cũng cho phép mỗi người xem nhận một playlist khác nhau, mở đường cho Vá 8.
2. **Dùng `kaltura/nginx-secure-token-module`**, module sinh ra đúng để làm việc này: nó nhận token ở query rồi **tự nhúng token vào các URL bên trong manifest m3u8** trả về client, khỏi phải tự viết backend sinh playlist. Ghép được với [`kaltura/nginx-vod-module`](https://github.com/kaltura/nginx-vod-module) nếu muốn dựng HLS on-the-fly từ MP4 gốc thay vì encode sẵn.

Sau khi vá, một chi tiết hay bị bỏ sót: **playlist phải `no-store`, còn segment thì cache thoải mái** nếu đã làm Vá 2 (segment mã hoá thì cache công khai cũng vô hại vì không có key chỉ là rác). Đây là chỗ tối ưu bandwidth đáng kể.

---

## Vá 2 — mã hoá AES-128 và phát key qua endpoint có kiểm tra quyền

Vá 1 chặn "đoán đường dẫn". Vá 2 chặn "đã lấy được link thì tải về làm gì". Sau vá này, đống `.ts` tải về không mở được bằng bất kỳ player nào.

### Encode: mỗi phim một key, IV riêng

```bash
openssl rand 16 > keys/sid-abc123.key
openssl rand -hex 16 > /tmp/iv.txt

# key_info_file đúng 3 dòng: URI ghi vào playlist | đường dẫn key trên đĩa | IV
cat > keys/sid-abc123.info <<EOF
https://phim.example.com/api/key/sid-abc123
/var/www/keys/sid-abc123.key
$(cat /tmp/iv.txt)
EOF

ffmpeg -i input.mp4 \
  -c:v libx264 -crf 23 -preset veryfast -c:a aac -b:a 128k \
  -hls_time 4 -hls_playlist_type vod \
  -hls_key_info_file keys/sid-abc123.info \
  -hls_flags independent_segments \
  -hls_segment_filename hls/sid-abc123/0/seg_%04d.ts \
  hls/sid-abc123/0/index.m3u8
```

ffmpeg sẽ ghi `#EXT-X-KEY:METHOD=AES-128,URI="...",IV=0x...` vào playlist; cơ chế AES-128 của HLS được hls.js hỗ trợ sẵn từ lâu, THEOplayer cũng hỗ trợ out of the box. Với key rotation theo từng nhóm segment thì ffmpeg có `-hls_enc 1` kèm `-hls_enc_key` / `-hls_enc_iv`, nhưng rotation thật sự chỉ đáng làm khi bạn đã có DRM, còn không thì chi phí quản lý key lớn hơn lợi ích.

### Phát key: đây mới là chỗ phải kỹ

```nginx
location /api/key/ {
    # key không bao giờ được cache, không bao giờ public
    add_header Cache-Control "no-store, private" always;
    add_header Pragma "no-cache" always;
    limit_req zone=key burst=3 nodelay;
    proxy_pass http://127.0.0.1:8080;   # app tự kiểm tra quyền rồi mới trả 16 byte
}
```

App phải làm đúng ba việc trước khi trả key: (1) session hợp lệ, (2) tài khoản này **được phép xem tập này** (không phải "khách được 3 tập" do JS tự nói), (3) sid trong path khớp sid mà phiên vừa `prepare`. Rồi trả **đúng 16 byte thô**, `Content-Type: application/octet-stream`.

Tăng thêm một nấc: gắn key vào phiên. Thay vì một key cố định cho cả phim, endpoint `/api/key/{sid}` trả key **đã bọc lại cho phiên đó** bằng AES-KW với khoá phiên — mỗi người xem nhận một bản key khác nhau, log được ai lấy key lúc nào. Mức này chỉ đáng làm khi đã có Vá 3, vì nó kéo theo việc phải sinh playlist theo phiên.

### Phía player

`hls.js` cho phép gắn header vào mọi request qua `xhrSetup`, dùng khi bạn muốn key endpoint nhận token thay vì cookie:

```js
const hls = new Hls({
  xhrSetup: (xhr, url) => {
    if (url.includes('/api/key/') || url.startsWith('/hls/')) {
      xhr.setRequestHeader('X-Play-Token', state.playToken);
    }
  },
  enableWorker: true,
});
```

Nếu được thì **dùng cookie `HttpOnly` vẫn hơn** custom header: header tuỳ biến trên media request dễ đụng CORS khi sau này bạn tách CDN ra subdomain khác, còn cookie thì đi theo tự nhiên.

### Vì sao vá này "khó cào" thật

Máy cào muốn có file xem được thì phải: lấy playlist đã ký (hết hạn 2 phút) → gọi key endpoint bằng session hợp lệ → tự giải AES-128 → ghép TS. Mỗi bước đều để lại log gắn với một tài khoản. Cộng Vá 5 vào là một tài khoản chỉ cào được vài tập trước khi bị khoá. So với hiện tại — nơi chỉ cần `curl` một đường dẫn đoán được — khác biệt là một trời.

---

## Vá 3 — quyền xem phải do server quyết, đừng để client giữ con số

Nếu "khách được xem 3 tập" nằm trong JS thì server vẫn encode, vẫn `prepare`, vẫn phục vụ m3u8 cho tập 4 — chỉ là UI không cho bấm. Máy cào bỏ qua UI.

Sửa nguyên tắc: **mọi endpoint chạm tới nội dung đều tự hỏi lại quyền**, không endpoint nào tin tham số do client đưa.

```js
// pseudocode cho /api/series/:sid/prepare/:idx và /api/key/:sid
async function assertCanPlay(user, sid, epIdx) {
  const s = await db.series(sid);
  if (!s.published) throw http(404);            // 404 chứ không phải 403, đừng tiết lộ sid tồn tại

  const granted = user?.tier === 'vip'
    ? true
    : epIdx < (user ? ACCESS.freeEpisodes : ACCESS.guestFreeEpisodes);
  if (!granted) {
    audit('deny_play', { uid: user?.id, sid, epIdx, ip: req.ip });
    throw http(403, { code: 'episode_locked' });
  }
}
```

Cùng một hàm đó phải chạy ở **cả ba chỗ**: `/prepare/`, endpoint phát playlist, và endpoint phát key. Thiếu một chỗ là hỏng cả vá.

Kèm theo: **gỡ hoặc khoá endpoint export**. Nếu server có sẵn đường "tải file về" thì đó là con đường ngắn nhất cho kẻ cào và nó vô hiệu hoá toàn bộ Vá 1 + Vá 2. Nếu tính năng tải là có thật và bạn muốn giữ, thì nó phải: chỉ cho VIP, mỗi tài khoản vài lượt một ngày, file sinh ra là **file đã mã hoá** (không phải MP4 trần), URL kết quả cũng ký và hết hạn như Vá 1, và mỗi lượt ghi vào `audit`.

---

## Vá 4 — chặn việc liệt kê cả thư viện

Máy cào không bắt đầu từ player, nó bắt đầu từ danh sách. `/api/catalog` trả JSON cho khách, có phân trang, nghĩa là một vòng `for` là lấy hết mã phim.

Bốn việc, làm cả bốn:

**Bắt đăng nhập mới được duyệt.** Khách chưa đăng nhập chỉ nhận một kệ cố định đã cache sẵn (10–20 item, render phía server, không có API để lật trang). Muốn tìm kiếm hay xem danh sách đầy đủ thì phải có tài khoản. Việc này một mình nó đã giết phần lớn máy cào tự động.

**Đừng trả tổng số trang.** Trả cursor (`next` là một chuỗi opaque) thay vì `totalPages: 148`. Không biết còn bao nhiêu thì không lên kế hoạch cào được, và cũng không khoe được quy mô thư viện.

**Mã hoá mã phim.** Đừng để `sid` thật lộ ra ở URL công khai. Dùng id mờ đổi theo phiên — cùng một phim, hai phiên khác nhau thấy hai chuỗi khác nhau, và chuỗi đó vô nghĩa khi chép sang phiên khác. `hashids` hoặc HMAC(sid, session_secret) cắt 8 ký tự là đủ. Điều này cũng làm hỏng luôn mọi công cụ đoán đường dẫn kiểu `/hls/1/0/index.m3u8`.

**Trần kết quả.** Một truy vấn tối đa 20 item, một tài khoản tối đa 200 item danh mục mỗi giờ. Vượt trần thì trả rỗng và ghi log, đừng trả lỗi — trả lỗi là dạy cho máy cào biết trần ở đâu.

---

## Vá 5 — rate limit hai tầng và quota theo tài khoản

Tầng nginx chặn theo IP, tầng app chặn theo tài khoản. Cần cả hai vì máy cào đổi IP được nhưng khó đổi tài khoản, còn tài khoản share được nhưng khó đổi IP liên tục.

```nginx
limit_req_zone  $binary_remote_addr zone=api:10m  rate=2r/s;
limit_req_zone  $binary_remote_addr zone=prep:10m rate=1r/m;   # prepare = encode, rất đắt
limit_req_zone  $binary_remote_addr zone=hls:10m  rate=25r/s;
limit_req_zone  $binary_remote_addr zone=key:10m  rate=5r/m;
limit_conn_zone $binary_remote_addr zone=conn:10m;

location /api/catalog  { limit_req zone=api  burst=5  nodelay; limit_conn conn 2; proxy_pass http://app; }
location /api/search   { limit_req zone=api  burst=5  nodelay; proxy_pass http://app; }
location ~ ^/api/series/[^/]+/prepare/ { limit_req zone=prep burst=2 nodelay; proxy_pass http://app; }
location /api/key/     { limit_req zone=key  burst=3  nodelay; proxy_pass http://app; }
location /hls/         { limit_req zone=hls  burst=40 nodelay; limit_conn conn 4;
                         # ... phần secure_link của Vá 1
                       }
```

Con số ở trên là điểm khởi đầu cho web phim ngắn: `prepare` chỉ 1 lần/phút vì đó là tác vụ nặng; `key` 5 lần/phút là quá đủ cho một người xem thật chuyển tập liên tục; segment 25 r/s thoải mái cho HLS 4 giây.

Tầng app, đếm bằng Redis với cửa sổ trượt:

```
mỗi tài khoản / 5 phút:  số sid phân biệt đã chạm  > 12  -> cờ scrape
mỗi tài khoản / 1 giờ:   số lần prepare             > 40  -> khoá tạm 15 phút
mỗi tài khoản / 24 giờ:  số lần export              > 3   -> khoá, báo người trực
mỗi IP      / 5 phút:    số sid phân biệt           > 25  -> chặn IP 1 giờ
```

**Chữ ký của máy cào rất dễ nhận và rất khác người xem thật.** Người thật: vài sid, xem lâu, segment tải rải rác, có lần tua. Máy cào: hàng chục sid trong vài phút, mỗi sid chỉ lấy playlist rồi đi, không có request segment lặp lại, thời gian giữa các request đều tăm tắp. Chỉ cần đếm `distinct sid` theo cửa sổ là bắt được gần hết, không cần machine learning gì cả.

**Bẫy mật.** Rải vào catalog vài item giả có `sid` không tồn tại trên đĩa, chỉ tài khoản thật mới không bao giờ chạm tới (vì UI không hiện). Bất kỳ request nào tới `/hls/<sid_honeypot>/` hay `/api/series/<sid_honeypot>/prepare/` thì đó chắc chắn là máy cào đang duyệt tuần tự — khoá tài khoản và IP ngay, không cần ngưỡng nào nữa. Đây là vá rẻ nhất trong cả file này và gần như không ai làm.

**Đừng chặn theo User-Agent.** `curl` bị chặn thì máy cào đổi UA trong 10 giây. Chặn theo hành vi mới có tác dụng.

---

## Vá 6 — trói phiên vào thiết bị và giới hạn xem đồng thời

Cookie phiên phải đặt đúng ba cờ, thiếu một là coi như chưa làm:

```js
res.cookie('sid', token, {
  httpOnly: true,
  secure: true,          // bắt buộc sau Vá 0
  sameSite: 'lax',
  maxAge: 7 * 24 * 3600 * 1000,
});
```

Trong token (JWT hoặc row trong DB) lưu thêm `ua_hash` = SHA-256(User-Agent + salt) và `ip_prefix` = 16 bit đầu của IP. Khi phát playlist hoặc key mà `ua_hash` lệch → coi như token bị chép đi máy khác, bắt đăng nhập lại. `ip_prefix` thì chỉ nên dùng để **ghi log và tính điểm**, đừng dùng để chặn cứng, vì người xem thật qua 4G đổi prefix thường xuyên.

Kèm hai luật dễ làm và hiệu quả:

- **Một tài khoản, một luồng phát cùng lúc.** Mỗi lần `prepare` sinh một `playToken` mới và huỷ token cũ; request media mang token đã huỷ thì 403. Chặn được cảnh một tài khoản VIP phát cho cả phòng.
- **Dọn sạch dấu vết token ở client.** Nếu trong code còn sót chỗ nào đọc/ghi token quản trị trong `localStorage` thì bỏ hẳn: token quyền cao không bao giờ được nằm ở thứ JavaScript đọc được, vì một lỗ XSS là mất hết. Token thường cũng nên chuyển sang cookie `HttpOnly`.

---

## Vá 7 — DRM thật: mức khó cào cao nhất mà còn tự host được

Nếu nội dung có bản quyền và đáng tiền, đây là chỗ dừng thật sự. AES-128 của Vá 2 vẫn bị phá bởi chính trình duyệt — người ta gắn hook vào `hls.js` để lấy key rồi giải. DRM thì khác: key nằm trong module bảo vệ của hệ điều hành, player không bao giờ thấy plaintext.

Quy trình:

1. **Đóng gói CENC** (Common Encryption, scheme `cbcs`) bằng Shaka Packager hoặc Bento4 — một lần encode ra bản mã hoá dùng chung được cho cả Widevine, FairPlay và PlayReady, thay vì ba bản riêng.
2. **Dựng license server.** Tự host thì có [`opendrm-org/opendrm`](https://github.com/opendrm-org/opendrm) — license server, key store, policy engine và packager cho cả Widevine / FairPlay / PlayReady, miễn phí cho một tổ chức theo giấy phép BSL 1.1. Nếu không muốn tự vận hành thì dùng dịch vụ (Axinom, BuyDRM, EZDRM) — tốn tiền theo lượng license nhưng đỡ phải lo policy engine.
3. **Đổi player.** `hls.js` không tự nói chuyện với DRM được; chuyển sang [`shaka-player`](https://shaka-project.github.io/shaka-player/docs/api/tutorial-drm-config.html) hoặc THEOplayer, cấu hình `drm.servers` trỏ về license server của bạn.
4. **Chốt policy theo mức bảo vệ.** Widevine L1 (hardware, chỉ có trên một số thiết bị) thì cho Full HD; L3 (software, gần như mọi trình duyệt desktop) thì **chỉ cho SD**. Đây là điểm hay bị bỏ qua: L3 đã bị break công khai, nên phát HD qua L3 là phát HD cho cả thế giới.

Chi phí thật của DRM không nằm ở license, nó nằm ở vận hành: phải lo packager, key rotation, policy, và player mới. Với web phim ngắn tự dựng thì mình chỉ khuyên làm DRM cho phần nội dung độc quyền, phần còn lại giữ AES-128 + signed URL là đủ.

---

## Vá 8 — watermark pháp y: không chặn được thì truy ra được

Hai kiểu, dùng cả hai vì chúng chặn hai thứ khác nhau.

**Watermark A/B theo phiên (chống ghi hình lại từ luồng phát).** Cùng một nội dung dựng thành hai biến thể hơi khác nhau; mỗi người xem nhận một chuỗi biến thể ngẫu nhiên mã hoá 30–64 bit session ID. Rò rỉ ra ngoài thì giải chuỗi đó là biết phiên nào, tức biết tài khoản nào. Có bản Go mã nguồn mở làm đúng việc này: [`rtagliaviaz/watermark-service`](https://github.com/rtagliaviaz/watermark-service) — CLI nhúng định danh vô hình vào luồng video bằng DCT. Một hệ thống video tự host khác cũng đã dành sẵn trường `protection = 'drm_cbcs'` và `watermark = 'forensic_ab'` trong schema, xem [`euron-sde-team/euron-video-system`](https://github.com/euron-sde-team/euron-video-system) để tham khảo cách mô hình hoá.

**Overlay động (chống quay màn hình).** Tên tài khoản + thời gian, đổi vị trí mỗi vài giây, render phía server vào segment (ffmpeg `drawtext`) chứ đừng chỉ chồng một lớp div trong DOM — lớp div thì máy cào không thèm nhìn tới, còn người quay màn hình thì xoá được bằng devtools. Overlay phía server tốn CPU encode nên chỉ bật cho nội dung độc quyền hoặc cho tài khoản có điểm rủi ro cao.

Nói rõ giới hạn: watermark **không ngăn được** việc tải segment. Nó là công cụ sau sự cố, để bạn biết ai và có bằng chứng. Đừng bán cho bản thân ý nghĩ "có watermark là an toàn".

---

## Vá 9 — chắn bot ngay ở cửa trước

Chỉ làm được sau khi có domain (Vá 0). Đứng trước nginx một lớp Cloudflare miễn phí đã cho: Bot Fight Mode, WAF rate limiting theo IP/quốc gia/đường dẫn, và Turnstile thay cho captcha khi có dấu hiệu bất thường.

Nếu muốn tự làm ở tầng app:

- **Bắt buộc một "vé" do JS sinh ra** cho mọi request `/api/` nhạy cảm (Turnstile token hoặc challenge tự viết). Máy cào đơn giản không chạy JS, thế là hết. Nhưng lưu ý: máy cào nghiêm túc có headless browser, nên đây là rào chứ không phải tường.
- **Vân tay TLS.** nginx thường không nhìn thấy JA3/JA4; muốn lọc theo vân tay client TLS thì cần module ngoài hoặc để Cloudflare làm và đọc header nó gửi xuống. `curl`, `python-requests`, `ffmpeg` mỗi thứ một vân tay rất đặc trưng, khác hẳn trình duyệt thật.
- **Chuột và cuộn.** Ghi vài tín hiệu tương tác tối thiểu trong phiên; phiên nào gọi API đều đặn 20 phút mà không có một sự kiện chuột nào thì gần chắc là bot.

---

## Những thứ đừng làm vì vô ích

Mình liệt kê vì thấy các web phim nhỏ hay tốn thời gian vào mấy thứ này:

- **Obfuscate JS.** Máy cào không đọc JS của bạn, nó đọc response. Obfuscate chỉ làm khó chính bạn khi debug.
- **Chặn theo User-Agent hoặc `Referer` một mình.** Đổi trong 10 giây. `Referer` chỉ nên dùng như **một tín hiệu cộng thêm** sau khi đã có chữ ký URL, không phải làm chốt chặn chính.
- **Đổi tên file thành chuỗi ngẫu nhiên.** Vẫn bị lộ trong playlist. Ngẫu nhiên không phải là bí mật.
- **Chặn chuột phải, ẩn thanh tải, `oncontextmenu=false`.** Không liên quan gì tới HTTP.
- **Đặt file ở thư mục "ẩn".** Nếu không có ACL thì không có gì ẩn cả.

Nguyên tắc để tự kiểm tra một ý tưởng chống cào: **nếu biện pháp đó nằm hoàn toàn trong thứ gửi xuống trình duyệt, nó không phải biện pháp bảo mật.**

---

## Tự kiểm tra sau khi vá

Bạn là chủ server nên tự cào chính mình là cách kiểm tra tốt nhất, làm từ máy khác (không phải IP bạn đang whitelist):

```bash
# 1. playlist phải chết khi không có chữ ký
curl -i "https://phim.example.com/hls/<sid>/0/index.m3u8"          # mong đợi 403

# 2. link đã ký phải hết hạn
curl -i "<playlist_url_da_ky>" ; sleep 180 ; curl -i "<playlist_url_da_ky>"   # lần hai mong đợi 410

# 3. chép link sang máy khác phải chết (nếu bạn trói IP)
# 4. segment tải về phải không mở được
ffmpeg -i <segment.ts> -f null -                                  # mong đợi lỗi, không đọc được stream

# 5. tập bị khoá phải bị server từ chối, không phải chỉ bị UI ẩn
curl -i -b cookie_khach.txt -X POST \
  "https://phim.example.com/api/series/<sid>/prepare/9"           # mong đợi 403 episode_locked

# 6. thử cào bằng công cụ thật
yt-dlp --list-formats "https://phim.example.com/<trang-xem>"      # mong đợi thất bại
```

Nếu cả sáu cái trên đều ra kết quả mong đợi thì web đã khó cào hơn phần lớn web phim cùng quy mô. Còn lại là chuyện vận hành: đọc log `audit` mỗi tuần, xem tài khoản nào chạm nhiều `sid` bất thường, và chỉnh ngưỡng cho tới khi không còn người xem thật nào bị oan.

---

## Bảng chọn nhanh

| Mức | Gồm các vá | Chặn được | Công sức |
|---|---|---|---|
| Tối thiểu | 0, 1, 3, 5 | cào hàng loạt bằng `curl`, duyệt thư viện không cần đăng nhập, xem tập khoá | 1–2 ngày |
| Khuyến nghị | thêm 2, 4, 6 | tải segment về dùng được, share tài khoản, liệt kê qua API | thêm 3–5 ngày |
| Nội dung có bản quyền | thêm 7, 8, 9 | phát lại offline, quay màn hình hàng loạt, truy ra người rò rỉ | 2–4 tuần + chi phí license |

---

## Nguồn tham khảo chính

- [`nginx-modules/ngx_http_hmac_secure_link_module`](https://github.com/nginx-modules/ngx_http_hmac_secure_link_module) — chữ ký HMAC kèm timestamp, chống replay
- [Module ngx_http_secure_link_module](https://nginx.org/en/docs/http/ngx_http_secure_link_module.html) — tài liệu chính thức của `secure_link` gốc
- [Securing URLs with the Secure Link Module in NGINX and NGINX Plus](https://www.f5.com/company/blog/nginx/securing-urls-secure-link-module-nginx-plus) — giải thích biến `$secure_link` và vòng đời link
- [`kaltura/nginx-secure-token-module`](https://github.com/kaltura/nginx-secure-token-module) — nhúng token vào URL bên trong manifest m3u8
- [`kaltura/nginx-vod-module`](https://github.com/kaltura/nginx-vod-module) — sinh HLS on-the-fly từ MP4
- [Secured HLS setup with Nginx as media server](https://gist.github.com/mrbar42/09c149059f72da2f09e652d4c5079919) — ví dụ trọn bộ nginx-rtmp + secure-link
- [`video-dev/hls.js`](https://github.com/video-dev/hls.js/issues/8) — cách hls.js đọc key URL từ playlist và giải AES-128
- [Content Protection for HLS with AES-128 Encryption](https://optiview.dolby.com/resources/blog/streaming/content-protection-for-hls-with-aes-128-encryption/) — AES-128 chống piracy tới đâu và không tới đâu
- [THEOplayer: AES-128 content protection](https://github.com/THEOplayer/documentation/blob/main/theoplayer/knowledge-base/02-content-protection/02-aes-128-encryption.md) — hành vi player với HLS AES-128
- [Ant Media Server: HLS AES Encryption](https://github.com/ant-media/Ant-Media-Server/wiki/HLS-AES-Encryption/b1016df07084846aece1550fec5387190271e204) — một triển khai AES-128 phía server để đối chiếu
- [`opendrm-org/opendrm`](https://github.com/opendrm-org/opendrm) — DRM tự host cho Widevine / FairPlay / PlayReady
- [Shaka Player: DRM Configuration](https://shaka-project.github.io/shaka-player/docs/api/tutorial-drm-config.html) — cấu hình DRM phía player
- [DRM Packaging for Widevine, FairPlay and PlayReady](https://www.forasoft.com/learn/video-encoding/articles/drm-packaging-widevine-fairplay-playready-cenc) — vì sao đóng gói CENC một lần dùng cho cả ba
- [`rtagliaviaz/watermark-service`](https://github.com/rtagliaviaz/watermark-service) — watermark pháp y DCT viết bằng Go
- [A/B Forensic Watermarking for OTT and Live Streams](https://www.forasoft.com/learn/video-streaming/articles-streaming/forensic-watermarking-ab-streaming) — cơ chế A/B và độ dài session ID
- [`euron-sde-team/euron-video-system`](https://github.com/euron-sde-team/euron-video-system) — hệ video tự host có sẵn trường `drm_cbcs` và `forensic_ab`
