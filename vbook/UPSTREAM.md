# Nguồn gốc thư mục `vbook/skill/`

Đây là **bản sao nguyên trạng** (vendor) của một repo khác, không phải code do repo này viết.

| Mục | Giá trị |
|---|---|
| Repo gốc | https://github.com/kychitoge/vbook-ext |
| Commit được lấy | `6538d15586f7fa9269b1de2c8db5afe14c1e5b8e` (`6538d15`) |
| Lời nhắn commit | `release: vbook-ext 24 extensions (v1 encrypted)` |
| Ngày lấy | 05-12-2026 |
| Phạm vi lấy | toàn bộ working tree, **trừ** thư mục `.git/` |
| Số đo | **383 file / 3 721 815 B** (đo bằng `du -cb`, khớp 100% với bản clone gốc) |
| Giấy phép | repo gốc **không có file LICENSE** nào (`git ls-files` tại `6538d15` không trả về `LICENSE*`) |

Vì repo gốc không kèm giấy phép, coi nội dung này là **tham khảo nội bộ**: không tự ý phát tán lại ra ngoài,
không xoá dòng ghi nguồn gốc này khi tái cấu trúc. Khi cần dùng lâu dài nên xin tác giả thêm LICENSE hoặc
dùng trực tiếp repo gốc.

## Những gì có bên trong

| Đường dẫn | Số đo | Vai trò |
|---|---|---|
| `.agents/skills/vbook-extensions/` | 146 file / 289 838 B (cả `.agents`) | skill chính: `SKILL.md` 3 035 B, `modes/` (create, fix, refactor, test, audit), `reference/` (`extension-api.md` 114 842 B, runtime 7 713 B, type-contracts 4 881 B, verify-checklist 2 647 B, cli 2 781 B), `scripts/vbook.js` 18 504 B, `templates/` theo loại |
| `docs/` | 9 file / 173 349 B | `CONTRIBUTING.md` 7 470 B, `EXTENSION_DEVELOPMENT_GUIDE.md`, `CLI_WORKFLOW.md`, `DECRYPTION_PATTERNS.md`, `SOURCE_OBFUSCATION_GUIDE.md`, `PROMPT_TEMPLATE.md`, `verify-checklist.md`, `VSCODE_TESTER.md`, `extension-api.md` |
| `tools/` | 35 file / 144 227 B | CLI `vbook` (`tools/cli/`) + pipeline mã hoá (`tools/encrypt/`) + `build-vsix.js` |
| `templates/` | 133 file / 126 516 B | khuôn theo loại extension (novel, video, audio, ai, tts, news, chinese_novel) |
| `.claude/` | 1 file / 665 B | `skills/vbook-extensions/` bản rút gọn trỏ về `.agents/skills/` |
| `extensions/` | 48 file / 2 461 445 B | 24 extension đã phát hành, mỗi cái chỉ gồm `plugin.zip` + `icon.png` |
| root | 11 file / 525 775 B | `plugin.json` catalog 13 438 B, `package.json` 2 174 B, `pnpm-lock.yaml` 77 379 B, `vbook-mcp-server.js` 4 299 B, `vbook-vscode-tester-0.0.5.vsix` 227 600 B, `qr.png` 185 757 B, `README.md` 7 789 B, `AGENTS.md` 6 022 B, `CLAUDE.md` 535 B, `.env.example` 198 B, `.gitignore` |

## Quy ước của repo gốc (tóm tắt, để không dùng sai)

- **Chỗ phát triển**: `extensions-src/<type>/<slug>/` — bị `.gitignore` của repo gốc, không bao giờ commit.
- **Chỗ phát hành**: `extensions/<type>/<slug>/` — **chỉ** `plugin.zip` và `icon.png`; thả file rời vào đó sẽ bị
  báo `[FORBIDDEN_PUBLIC_FILES(...)]`.
- **Catalog root `plugin.json` không sửa tay**: sinh bằng `npm run build:catalog`; sửa tay sẽ bị `[NOT_IN_ROOT]`
  hoặc `[OUTDATED_ZIP]`.
- Repo gốc có `.gitignore` riêng; nó đã được copy kèm và **không chặn** bất kỳ file nào trong 383 file ở trên
  (kiểm chứng: `git ls-files vbook/skill | wc -l` = 383).
