# Lane vBook — extension cho app đọc truyện (vBook / Novel Reader)

Thư mục này chứa **toàn bộ** những gì liên quan tới nguồn dạng vBook extension. Nguồn Legado nằm ở `../legado/`.

## Cấu trúc

| Đường dẫn | Số đo (05-12) | Vai trò |
|---|---|---|
| `skill/` | 383 file / 3 721 815 B | bản sao nguyên trạng `kychitoge/vbook-ext` — xem `UPSTREAM.md` |
| `studio/` | 5 file | `studio.js` 34 642 B + `package.json`, `package-lock.json`, `README.md`, `.gitignore` — tool test/install/pack/scan/push của Thiên Thư Các |
| `sources/` | 0 file (+ `README.md`) | chỗ đặt extension đang soạn (`sources/<ext-id>/plugin.json` + `src/*.js` + `icon.png`) |
| `zips/` | 0 file (+ `README.md`) | package đã phát hành `zips/<ext-id>.zip` — app tải từ đây qua raw URL |
| `icons/` | 0 file (+ `README.md`) | icon `icons/<ext-id>.png` phục vụ catalog |

Catalog vẫn nằm ở **root repo**: `../plugin.json` (`{metadata, data[]}`). App đăng ký kho bằng chính raw URL của
file đó, nên đường dẫn trong mỗi entry phải là raw URL đầy đủ, ví dụ
`https://raw.githubusercontent.com/hongtrantiende/Extransion-TTC/main/vbook/zips/<ext-id>.zip`.

## Hai bộ tool, đừng lẫn

| Việc | Dùng | Ghi chú |
|---|---|---|
| Test / cài / đóng gói theo luồng cũ của repo | `node studio/studio.js <test\|install\|pack\|scan\|push>` | chạy qua dịch vụ web `127.0.0.1:1122` của app; đường dẫn suy từ vị trí `studio/` nên **không được dời** `studio/` đi chỗ khác |
| Làm extension mới theo khuôn chuẩn | `skill/` (`npm i` trong `skill/`, rồi `npm run ext:create`, `ext:validate`, `ext:verify`, `build:ext`) | kèm MCP server `skill/vbook-mcp-server.js` và VS Code tester `skill/vbook-vscode-tester-0.0.5.vsix` |
| Khuôn file `plugin.zip` | `UPSTREAM.md` + `../legado/skill/references/12-vbook-publish.md` | đo từ `Darkrai9x/vbook-extensions/truyenfull`: `plugin.json` 560 B (`metadata` 9 khoá + `script` 7 hàm), `icon.png` 1 532 B, 9 file `src/*.js` 13 008 B |
| Đăng lên chợ `vbookext.me` | `../legado/skill/references/12-vbook-publish.md` | chợ **không** có form tự đăng; catalog thật là `repository.json` của repo `vbook-ext-admin` (19 nguồn, 3 233 B) |

## Ràng buộc kỹ thuật của script extension

- Runtime là Rhino cũ → **chỉ ES5**: không `let`/`const`/arrow/`async`/template literal.
- Điểm vào `function execute(...)`, trả `Response.success(...)`, có `fetch`, `Html.parse`, `response.html()`,
  `load('config.js')`, `sleep`.
- Sau khi sửa `skill/` thì mọi file trong đó phải giữ nguyên so với commit `6538d15`; muốn sửa thì sửa ở repo gốc.
