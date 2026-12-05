# 12. Đăng một extension VBook lên chợ `vbookext.me`

Đo ngày 05-12-2026 bằng `curl` + `api.github.com`, không suy đoán. Đọc file này khi đã viết xong extension và muốn nó
**hiện trên web** chứ không chỉ gửi link cho bạn bè.

## A. Bản chất site: máy tổng hợp, không phải nơi tự đăng

`vbookext.me` là "VBook Customizer" của `kychitoge`. Nó **không chứa file ext nào** và **không có form nạp ext**:
quét `script.js` (**95 310 B**) thấy `submit` = **0** lần, `upload` = **0** lần, nhưng `shelf` = **378** lần,
`catalog` = **63** lần. Danh mục mà web hiển thị lấy từ:

```
GET https://www.vbookext.me/api/plugin.json -> 297 521 B
metadata: {"author":"kychi","name":"VBook Extension Catalog","is_virtual":true,"is_master":true}
data    : 782 phan tu, moi phan tu dung 9 khoa (name, author, path, version, source, icon, description, type, locale)
```

`data` của kho tổng là **liên kết chéo** từ **19** file `plugin.json` của **19** kho GitHub khác nhau, liệt kê trong:

```
https://raw.githubusercontent.com/kychitoge/vbook-ext-admin/master/repository.json  (3 233 B, 19 phan tu)
moi phan tu dung 3 khoa: link, author, description
```

6 kho đầu trong 19: `Darkrai9x/vbook-extensions` (xuat hien 3 lan: `plugin.json`, `chinese_plugin.json`, `audio.json`,
nhan `vBook`), `lethituyen/vbooks-extension` (Nhocconsr), `hajljnopera/vbook-ext`, `Moleys/vbook-ext`,
`dat-bi/ext-vbook` (B), `duongden/vbook` (Đường đen). Kho cuối cùng là của chủ site: `kychitoge/vbook-ext` (kychi).

⇒ **Muốn có thẻ trên web thì `path` của mình phải lọt vào 1 trong 19 file `plugin.json` được `repository.json` trỏ tới.**

## B. Ba tuyến, xếp theo thực tế

| Tuyến | Việc phải làm | Bằng chứng đo được | Rủi ro |
|---|---|---|---|
| 1. PR vào kho gốc `Darkrai9x/vbook-extensions` | Fork, thêm thư mục `<ext>/plugin.zip` + `<ext>/icon.png`, nối 1 phần tử 9 khoá vào `plugin.json` (gốc, **11 289 B**) hoặc file theo loại (`chinese_plugin.json`, `video_plugin.json`, `audio.json`, `translate.json`, `forum.json`, `ai.json`, `tts.json`) rồi mở PR | search `is:pr` = **89** PR, PR 128/127 merge ngày **25-11-2026**, repo pushed **03-12-2026**, **119** sao, **88** fork, **16** issue mở | phụ thuộc người duyệt; tên tác giả trong thẻ sẽ là `vBook` |
| 2. Kho riêng + xin chủ site thêm link | Tạo repo riêng y hệt khuôn `Moleys/vbook-ext` (`plugin.json` **9 713 B**, mục lục trỏ `raw.githubusercontent.com/<you>/<repo>/main/<ext>/plugin.zip`), rồi đưa link `plugin.json` cho `kychitoge` qua Discord `kyctg` (footer site + gitbook đều trỏ về đó) | `repository.json` nằm ở kho **`kychitoge/vbook-ext-admin`**, **0** sao / **0** fork / **0** issue ⇒ không có đường PR tự động; `admin.html` có khối "Nguồn kho lưu trữ bổ sung" + "Liên kết plugin.json" + "Thêm nguồn đóng góp" nhưng chặn sau "**Mã quản trị**" | phải chờ; tỉ lệ bị từ chối không đo được |
| 3. Không cần web vẫn dùng được ngay | Đưa thẳng `https://raw.githubusercontent.com/<you>/<repo>/main/plugin.json` cho người dùng dán vào vBook, hoặc dựng deep link mà chính site tạo | `script.js`: `buildInstallDeepLink()` = ``vbookapp://install-source?url=${encodeURIComponent(cleanUrl)}`` | **0** thẻ trên chợ, không có lượt dùng / điểm |

## C. Kệ (shelf) KHÔNG phải chỗ để giắt ext lạ

Nhiều người nghĩ tạo "kệ" trên web rồi nhét ext của mình vào. Sai, và đây là số:

- `POST /api/registry/save` từ client chỉ gửi `{id, title, author, description, extension_ids, is_public, owner_id}` —
  tức **danh sách id**, không gửi nội dung ext.
- Kết quả lưu: `GET /api/registry/vbook-f7b28d50.json` = **51 002 B**, `metadata` có `catalog_version`
  (`0765a7015d171bd1`), `owner_id` (`usr_66a4431f08c6`), `totalItems` **122**, `usage` **1164**; `data` = **122** phần tử
  **đã là bản snapshot 9 khoá** lấy từ kho tổng tại lúc lưu. Id không tồn tại trong kho tổng thì không có gì để snapshot.
- Chợ kệ: `GET /api/registry/market` = **528 260 B**, trả `{success, data}` với **50** kệ, mỗi kệ có `usage_count`
  ⇒ kệ chỉ là **bộ sưu tập** ext đã có, hiển thị thật (khác với ext mới).
- Kệ còn chết theo thời gian: gitbook `danh-sach-nguon.md` (**3 016 B** / **49** dòng) ghi "Các kệ không được sử dụng sau
  **37 ngày** sẽ bị xoá", danh tính gắn vào **trình duyệt đã tạo** (không tài khoản), đổi máy phải có mã khôi phục
  `vbk-sec-...` (trang `profile.html`).
- Chia sẻ kệ không cần server: `shelf.html?data=` + `btoa(unescape(encodeURIComponent(JSON.stringify({title, author, exts}))))`,
  `exts` là mảng chuỗi `name::author` — vẫn là id của kho tổng.

## D. Khuôn file phải có (đo từ gói thật `truyenfull` trong kho gốc)

`https://raw.githubusercontent.com/Darkrai9x/vbook-extensions/master/truyenfull/plugin.zip` = **7 579 B**, bên trong
**11** entry: `plugin.json` **560 B**, `icon.png` **1 532 B**, **9** file `src/*.js` tổng **13 008 B**
(`detail` 2 677, `search` 900, `chap` 1 942, `genre` 3 625, `home` 1 602, `config` 125, `gen` 815, `toc` 553, `page` 769).

```jsonc
// plugin.json trong zip - metadata dung 9 khoa, script map 7 phan tu
{
  "metadata": {
    "name": "Truyen Full", "author": "vBook", "version": 15,
    "source": "https://truyenfull.live",
    "regexp": "(www\\.)?truyenfull\\.(live|today|vn|net|io|bio|vision)/[^/?#]+/?(\\?[^#]*)?(#.*)?$",
    "description": "Doc truyen tren trang Truyen Full",
    "locale": "vi_VN", "type": "novel", "language": "javascript"
  },
  "script": { "home": "home.js", "genre": "genre.js", "detail": "detail.js",
              "search": "search.js", "page": "page.js", "toc": "toc.js", "chap": "chap.js" }
}
```

`regexp` **không phải chi tiết trang trí**: ext "Legado" dùng `((\d+)[.](\d+)[.](\d+)[.](\d+)|localhost):1122/(.*?)`
để webview của app biết URL nào do ext mình bắt. Thiếu `regexp` thì mở link trong app không nhảy đúng ext.

Mỗi file JS tự khai báo hàm `execute(...)`: `home()` không tham số, `toc(url)`, `search(key, page)`, `chap(url)`,
`detail(url)`; mọi hàm trả qua `Response.success(...)`; chỉ có `fetch`, `Html.parse`, `load('config.js')`, `sleep()`.
Khuôn `plugin.json` ở **cấp kho** (để web liệt kê) là mảng 9 khoá như mục A, `path` trỏ thẳng `plugin.zip` trên
`raw.githubusercontent.com`.

## E. Kiểm trước khi xin đăng

1. Đếm file trong zip: phải đúng `plugin.json` + `icon.png` + các `src/*.js`, **không** có thư mục rác `__MACOSX/`
   (gói `Moleys/legado` có **10** blob rác — gói của mình thì 0).
2. `icon.png` **1 532 B** là chuẩn đang dùng; repo gốc có `mkicon.py` (**1 190 B**) để sinh icon từ ảnh nguồn.
3. Bump `version` trong **cả hai** nơi (metadata trong zip và phần tử trong `plugin.json` cấp kho) — web hiển thị
   `version` từ kho tổng, lệch nhau thì app không cập nhật.
4. Test bằng dev server của app (bật 7 lần chạm số phiên bản) qua `scripts/vbook.js`
   (`connect|test|testall|build|install`, **18 504 B**) — không tự chế REST.
5. Kiểm chuỗi thuần: ext tiếng Việt thì `locale: vi_VN`, `type: novel`; tên ext ngắn, không emoji
   (kho tổng vẫn có emoji trong `description` nhưng không bắt buộc).
