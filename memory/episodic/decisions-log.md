# Architecture Decisions Log

This document records the architectural decisions made during development.

---

## 📅 2026-07-19
### Decision: Clean Duplicate Extension Entries (Deduplication)
- **Status**: Approved & Executed.
- **Context**: The `plugin.json` in the root workspace listed 231 extensions, but only 195 unique extensions were actually loaded in Novela APK due to name slug conflicts.
- **Decision**: Programmatically deduplicate `plugin.json`, synchronize the change with the hardcoded array in `index.html` (`sourcesData`), and delete the resulting orphaned `.zip` files in `zips/` and `.png`/`.ico` files in `icons/`.
- **Consequences**:
  - `plugin.json` and `index.html` are now perfectly in sync.
  - The repository size is reduced by removing redundant `.zip` files.
  - The catalog count shown in the app matches the file content exactly.

### Decision: Patch and Repackage Redirected Extensions
- **Status**: Approved & Executed.
- **Context**: Several domains in `plugin.json` have changed due to redirects, causing crawl failures. Captcha protected sites (returning HTTP 403) are intentionally skipped.
- **Decision**: Programmatically extract the 10 modified zips, replace all internal/master old domains with the correct new domains, perform device test runs to verify parsing logic where possible, increment versions, rebuild the `.zip` packages, and update master indexes.
- **Consequences**:
  - The 10 redirected extensions are now updated with fresh, live domains.
  - Testing verified successful crawl pipelines on the device (e.g. `say-hentai`, `nguoi-lao-dong` parsing 8,200 chars).
  - Version increments prevent local cache mismatch on clients.

### Decision: Update Wikidich domain to live wikidichvn.com
- **Status**: Approved & Executed.
- **Context**: `wikidich.net` is offline (DNS `ENODATA`). The active service is running on `wikidichvn.com`.
- **Decision**: Extract `wikidich.zip` to `extensions/wikidich`, replace the internal domain `wikidich.com.vn` with the new active domain `wikidichvn.com`, test on-device to verify crawler capability (fully passed with 8,498 chars parsed), repackage, and update indexes.
- **Consequences**:
  - The Wikidich extension catalog entry and code now point to the live `wikidichvn.com` URL.
  - User search, toc, and chapter load on Novela client will correctly request the working server.

### Decision: Replace Wikidich Convert (wikicv.net) with version from custom registry
- **Status**: Approved & Executed.
- **Context**: (ghi chú lại sau khi gỡ lane extension) Người dùng yêu cầu bỏ bản đổi tên `wikidich.org` và thay bằng
  bản "Wiki Dịch" (wikicv.org) đã kiểm chứng, tải từ kho registry tùy chỉnh của chợ extension qua endpoint
  `api/registry` với định danh kệ lưu_trữ gốc (`...175573b4.json`).
- **Decision**: Download the zip from the custom registry, extract it to `extensions/wikicv.net` (matching the original name in the catalog), update its author to `Novela` inside its metadata, bump its version to 28, rebuild the zip `wikicv.net.zip`, and update the root `plugin.json` to map name "Wiki Dịch" and source "https://wikicv.org".
- **Consequences**:
  - The repository's "Wiki Dịch" (wikicv.net) extension is now replaced with the custom registry version using `wikicv.org`.
  - Author and version increments are properly synced in the master catalog.

### Decision: Update Truyện Full (truyen-full) domain and name to truyenfull.live
- **Status**: Approved & Executed.
- **Context**: `truyenfull.today` is offline/blocked. The new working domain is `https://truyenfull.live`.
- **Decision**: Extract `truyen-full.zip` to folder `extensions/truyen-full`. Update internal domains to `https://truyenfull.live` in `plugin.json` and `src/config.js`. Update metadata name and master catalog name to `truyenfull.live` to avoid duplication. Bumped version to 14, repackaged, and uploaded to device.
- **Consequences**:
  - The "truyenfull.live" (formerly truyenfull.today) extension points to the live domain.
  - Test run passed successfully on the device for catalog and detail parsing.

### Decision: Delete 5 Obsolete Extensions
- **Status**: Approved & Executed.
- **Context**: The user requested deletion of `wevino.store`, `iq.com`, `youku.tv`, `motchillzc.cc`, and `envasion.net` because they are obsolete/dead.
- **Decision**: Wrote a deletion script, removed all 5 metadata entries from the master `plugin.json`, deleted their compiled zips from `zips/`, deleted their icon images from `icons/`, deleted their extracted folders from `extensions/`, and pushed the changes to GitHub.
- **Consequences**:
  - The catalog is now clean of these 5 obsolete extensions.
  - Disk footprint is reduced.

### Decision: Update Hentai Extensions from custom registry
- **Status**: Approved & Executed.
- **Context**: (ghi chú lại sau khi gỡ lane extension) Người dùng yêu cầu thay bản `hentaivietsub.com` cũ và thêm mới
  extension `HentaiZBot`, cả hai tải từ cùng kho registry tùy chỉnh của chợ extension qua endpoint `api/registry`
  (định danh `...d77fb523.json`).
- **Decision**: Downloaded the custom registry zips, extracted them to `extensions/hentaivietsub-com` and `extensions/hentaizbot`, updated metadata author to `Novela`, incremented versions, packaged them, extracted/updated icons, and synced root `plugin.json` index.
- **Consequences**:
  - Updated `HentaiVietsub.com` and new `HentaiZBot` are now available in the master catalog.
  - Both carry correct `Novela` authorship metadata.

### Decision: Implement 抖音小说 (douyinxs) and 奇·阅读 (qiyuedu8) Chinese extensions
- **Status**: Approved & Executed.
- **Context**: The user requested new Chinese novel extensions that have search and explore capabilities missing from the current repo.
- **Decision**: Implemented `抖音小说` (`douyinxs`) and `奇·阅读` (`qiyuedu8`).
  - Scaffolded both directories under `extensions/`.
  - Implemented dynamic cover computation for `douyinxs` (`Math.floor(id / 6) - 1`) to enable cover images on the explore/home screens.
  - Implemented paginated chapter catalog fetching utilizing `page.js` returning a plain array of string URLs and custom subpage crawling in `toc.js`.
  - Generated premium custom icons for both extensions and registered them in `icons/` and root `plugin.json` registry.
- **Consequences**:
  - `douyinxs` and `qiyuedu8` are fully functional, successfully tested on-device (fully passed testing pipelines with 1500+ chapters and 3400+ characters read), and compiled to the GitHub registry.
  - Both extensions are available in the public catalog under author `Novela` with versions 6 and 3 respectively.

### Decision: Rename new Chinese extensions to short names (douyinxs, qiyuedu8)
- **Status**: Approved & Executed.
- **Context**: The new folders were initially named `douyinxs-com` and `qiyuedu8-top`. The user chose to simplify the folder names to the short domain names `douyinxs` and `qiyuedu8` (Option 2).
- **Decision**: Cleaned up the old zip and icon versions, renamed folder names to `douyinxs` and `qiyuedu8`, updated root `plugin.json` paths and icons, rebuilt the packages (`zips/douyinxs.zip`, `zips/qiyuedu8.zip`), and pushed the changes to GitHub.
- **Consequences**:
  - Folders, zip packages, icon images, and root catalog registry indices are now fully aligned and named consistently.

### Decision: Skip Zongheng extension in favor of Tadu
- **Status**: Approved.
- **Context**: The mobile site `m.zongheng.com` returned HTTP 500 on the phone due to dirty session/WAF cookies stored in the app's persistent storage (`novel_reader_prefs.xml` under `ext_cookies_zongheng` and WebView `app_webview/Default/Cookies`). While we built the debug APK and proved that clearing the files via ADB `run-as` resolved the error, we cannot programmatically clear cookies on the user's release build. Thus, we decided to abandon Zongheng.
- **Decision**: Skip Zongheng and replace it with **Tadu (`tadu.com`)** as the 3rd Chinese extension.
- **Consequences**:
  - The Zongheng extension directory `extensions/zongheng` is scheduled for replacement/cleanup.

### Decision: Build Tadu extension (tadu)
- **Status**: In Progress.
- **Context**: Tadu (`m.tadu.com`) is a major Chinese original web novel site with no Alibaba Cloud WAF (aliyunwaf) redirections/blocks.
- **Decision**: Create the `tadu` extension under `extensions/tadu`. Use mobile URL structures `/rank` and `/category` for home/explore, `/book/<id>` for details, and `/rank/listContinue?pageNum=2` for pagination.
- **Consequences**:
  - Tadu crawler scripts are being designed and tested.

### Decision: Remove piaoyuxuan.com extension
- **Status**: Approved & Executed.
- **Context**: The extension `piaoyuxuan.com` returned HTTP 403 / dead source status.
- **Decision**: Removed `piaoyuxuan.com` extension files (`icons/piaoyuxuan.png`, `zips/piaoyuxuan.zip`, `sources/piaoyuxuan_com.json`), removed entries from `plugin.json` and `sources.json`, updated `scan_report.json` and `scan_report.md`, and pushed to GitHub.
- **Consequences**:
  - Catalog index counts updated (`plugin.json` 193 -> 192, `sources.json` 248 -> 247).

### Decision: Build Báo Mới RSS source with JS content rule
- **Status**: Approved & Executed.
- **Context**: Báo Mới has no public RSS feed. Its static article DOM lazy-loads images: `<img>` only contains a 1px base64 placeholder, while the real absolute image URLs are embedded in `__NEXT_DATA__`. A plain `class.content-body@html` rule therefore produced articles with missing images. An initial version also set `ruleDescription`, which made the reader show the short description instead of fetching the full article.
- **Decision**: Create a Legado RSS source for `https://baomoi.com` using HTML list rules (`.bm-card`) and a `@js:` content rule that parses `__NEXT_DATA__` (`props.pageProps.resp.data.content.bodys`) and rebuilds the article as `<p>` text plus `<img>` blocks in order, with a meta-description fallback. Leave `ruleDescription` empty so the reader always fetches the full content page. Use desktop `User-Agent` in the `header` JSON string. Update installed sources by `deleteRssSources` then `saveRssSources`.
- **Consequences**:
  - The Báo Mới RSS source parses 76 articles on the homepage, 17 category tabs, and article content with correct absolute images (verified through the RSS debug WebSocket and on-device).
  - The full rule-syntax and debugging knowledge is recorded in `memory/semantic/legado-rss-sources.md` and `memory/episodic/lessons-learned.md`.

### Decision: Add Truyện QQ RSS source
- **Status**: Installed on device; debug verified.
- **Context**: (ghi chú lại sau khi gỡ lane extension) Extension Truyện QQ đã tồn tại dưới dạng zip trong thư mục
  package của lane extension, nhưng `legado/rss/` lúc đó mới chỉ có Báo Mới. Site không có RSS công khai; danh sách là HTML và ảnh chương tải trễ.
- **Decision**: Add `legado/rss/truyenqq.json` with 7 tabs, `class.list_grid@tag.li` article selector, `last_chapter` as article link, and an ES5 `@js:` content rule that extracts `img.lazy` chapter images. Keep `ruleDescription` empty. Add source to `legado/rss/sources.json`.
- **Consequences**: RSS aggregate is 2 sources; each feed item opens the latest chapter with all images. Validated locally and installed to the phone via `saveRssSources`; RSS debug WebSocket returned 42 list items and 32 chapter images. List/content parsing verified on-device; visual image rendering still relies on the app WebView/source headers.

### Decision: Reorganize repo into extension, book and RSS lanes
- **Status**: Approved & executed locally; final push pending.
- **Context**: (ghi chú lại sau khi gỡ lane extension) Root trộn lẫn 248 book source, 195 zip, icon, studio và một script CLI cũ nằm lồng trong `ext-novela/`; `index.html` hardcode 195 mục mock còn `sources.json` phần lớn là nguồn mock.
- **Decision**: Keep root entry points (`plugin.json`, `sources.json`, `index.html`, dictionaries). Move packages/icons/studio into `extensions/`, book sources into `legado/books/`, RSS into `legado/rss/`. Keep 5 real book sources, move 2 sangtacviet to `skipped/`, remove 246 mock. Delete `ext-novela` after salvaging four reference docs. Replace web hardcode with `fetch('plugin.json')`.
- **Consequences**:
  - Catalog remains 192 extensions / 192 zips / 190 icons; two extensions intentionally have no icon at that time (later repaired).
  - Old raw URLs under `main/zips/` and `main/icons/` are gone; app reads `plugin.json`.
  - `studio` là tool duy nhất; các lệnh của script CLI cũ không còn hiệu lực.
  - Canonical knowledge moved to `docs/`; `scripts/catalog.py` builds/validates the aggregate.

### Decision: Normalize extension metadata without breaking encrypted sources
- **Status**: Approved, executed, and pushed in `8d203f9`.
- **Context**: The user requested all extension `plugin.json` metadata to use a consistent author and description, bump every version by one, and update GitHub. Previous investigation found that 55 zips have `metadata.encrypt: true` and use their metadata as a decryption key/salt.
- **Decision**: Normalize only the 137 non-encrypted extensions: author `Thiên Thư Các`; descriptions `Truyện chữ` (`novel`), `Truyện Trung` (`chinese_novel`), `Truyện tranh` (`comic`), `Phim` (`video`); version +1; root entries synced with zip metadata. Preserve the original `plugin.json` bytes and root entries for all 55 encrypted zips. Sync the four local source `plugin.json` files to the published metadata.
- **Consequences**:
  - 137 extensions now share one author and category description; 55 encrypted extensions retain their original authors/versions to remain loadable.
  - All non-encrypted root/zip metadata matches; all zip contents other than `plugin.json` are byte-identical to `HEAD`.
  - `python3 scripts/catalog.py validate` passes with 0 errors and 0 warnings.


### Decision: Repair malformed and missing extension icons
- **Status**: Approved, executed, and pushed in `4200fb4`.
- **Context**: The user reported extensions without icons and noticed the Bilibili Trung Quốc icon looked different. Audit found 31 files named `.png` that actually contained ICO, JPEG, or WebP data, plus two extensions with no icon at all (`uukanshu.cc`, `m.xtyxsw.org`). The Bilibili icon itself was not changed by the metadata commit; it had been replaced earlier in `2fbf83a` with the official blue logo.
- **Decision**: Decode/re-encode the 31 malformed icons as real PNG, add a favicon-based icon for `uukanshu`, add a generated mark for `m.xtyxsw.org`, sync each repaired `icon.png` into its zip, and update the two missing root icon fields. Keep the current official Bilibili icon.
- **Consequences**:
  - Catalog now has 192 icons and 0 empty icons; every zip contains a matching PNG `icon.png`.
  - All encrypted zips retain byte-identical `plugin.json`; only their icon member changed.
  - Validator reports 192 entries, 192 zips, 192 icons, 0 empty icons, 0 errors.

### Decision: Add HHTQ video extension
- **Status**: Built, tested on device, catalog updated locally; push pending.
- **Context**: (ghi chú lại sau khi gỡ lane extension) Người dùng yêu cầu một extension cho `hhtq.io`, trang anime Trung Quốc có trang chủ/tìm kiếm/chi tiết/mục lục và nhúng video nhiều lớp.
- **Decision**: Add `hhtq` source, icon, and zip. Home exposes "Phim mới cập nhật" (paginated) and "Tập mới hôm nay" (page 1 only). TOC dedupes server tiles and prefers vietsub. `chap.js` resolves episode iframe → embed iframe → player page → first `.m3u8`. Import as `HHTQ` version 1.
- **Consequences**: Catalog grows to 193 entries / 193 zips / 193 icons. Search and today list intentionally stop at page 1 because the site returns 404 for page 2. Full pipeline tested: 24 home items, 24 page-2 items, 7 today items, 12 search results, 9 TOC entries, m3u8 resolved.

### Decision: Fix HHTQ video stream resolution and install v2

- **Status**: Implemented locally; v2 uploaded to device, restart/playback test pending; not pushed.
- **Context**: HHTQ `.m3u8` URL from the player iframe was a wrapper page, not an HLS playlist. Fetching with `Referer: https://hhtq.io/` returned 403; `Referer: https://yanhh3d.chat/` returned 200 HTML with `data-obf`.
- **Decision**: Update `chap.js` to fetch the wrapper with the player origin as `Referer`, base64-decode `data-obf`, parse `{sU,pU,eK,hD}`, and return `pU` with `User-Agent`/`Referer` headers. Keep a direct-URL fallback only when no `data-obf` exists. Bump to version 2 and upload the zip through `POST /uploadExtension` because Novela/Legado returns 404 for `/install`.
- **Consequences**: Device test with a unique temporary plugin name returned the `pU` URL (`.../stream-plain?t=...`) and a valid HLS playlist. Segments are PNG polyglot files with MPEG-TS starting at byte 271; ExoPlayer's HLS TS fallback should skip the prefix. Existing `HHTQ` name remains cached in `/test` until the app is restarted. Catalog validator passes 193/193/193, 0 errors.

## 2026-12-06

### Decision: Add the first audio source (`metruyenaudio`, `bookSourceType: 1`)
- **Status**: Built, measured offline, verified 5/5 targets on the phone through the web-service bridge,
  catalog rebuilt and validated; committed to the session outcome branch.
- **Context**: The user asked for an audio book source for `https://metruyenaudio.online/`. The lane had 19 text,
  image and video sources and no `bookSourceType: 1` entry, so nothing in the repo documented the audio contract.
- **Decision**: Generate the source with a single Python script (`json.dump`, no hand edits). Use
  `https://metruyenaudio.online/api/search?q={{key}}&limit=50` for Search only, and parse the Next.js flight
  payload for Explore, Info, Toc and Content. Emit every JS rule as `@js:(function(){ ... })()`. Mark paid
  chapters with `isVip` (badge) rather than `isPay` so the app still attempts playback. Keep
  `enabledCookieJar: false` and document `loginUrl` as the path to the locked catalogue. `customOrder: 100`,
  group `Tiếng Việt;Audio`.
- **Consequences**: Lane grows to 20 sources (312 627 B of JSON, aggregate 320 477 B, 935 explore tabs,
  183 `@js:` blocks). Anonymous playback works for roughly the first five chapters per book; beyond that
  `/api/audio/<id>` returns 403 and the chapter resolves to empty content. Search depends on an endpoint that
  robots.txt disallows, which is recorded in `bookSourceComment` and `references/09`.

### Decision: Build the first self-made video source (`tutienhoi`, `bookSourceType: 4`) with chapter mapping A
- **Status**: Built, measured offline, verified 5/5 milestones plus four extra tabs on the phone through the
  web-service bridge, catalog rebuilt and validated (`OK: 0 errors, 0 warning(s)`).
- **Context**: The lane held 20 sources; three `Video 18+` entries came from public APIs or plain DOM, so nothing
  documented a video source whose data only exists inside a Next.js RSC payload. The user chose mapping **A**: one
  chapter = one film part, taken from `series_parts.items[]`, with the episode count and duration carried in the
  chapter label.
- **Decision**: Generate the source from one Python script (`json.dump`, no hand edits) with a `js()` helper that
  collapses each rule to a single-line IIFE and refuses stray `//`. Decode flight strings with one
  `replace(/\\(.)/g, '$1')` pass. Build lists in three ordered passes (`data-tp-tip` cards, container boxes for
  sibling posters, bare anchors with a poster map). Point `bookUrl` at `/chi-tiet-phim/...` and `chapterUrl` at
  `/xem-phim/.../<part>`, synthesising one chapter from `movie.watch_url` when a film has no parts. Content prefers
  `native_hls_url` over the three PNG-disguised keys. `customOrder: 101`, group `Tiếng Việt;Video`, Chrome Android
  UA in `header`, `enabledCookieJar: false`, `respondTime: 180000`.
- **Consequences**: Lane grows to 21 sources (346 445 B of JSON, aggregate 354 516 B, 974 explore tabs, 209
  `@js:` blocks). Playback is proven at the byte level - `native_hls_url` yields byte-exact MPEG-TS with H.264 and
  AAC - but end-to-end playback still needs a real tap on the play button. Because stream tokens expire within
  minutes, the source must re-resolve the watch page per play rather than cache a playlist URL.

### Decision: Build a video source for `hongguoduanju.com` and skip DASH instead of chasing it
- **Status**: Built, 65/65 offline harness, one live end-to-end run on a second series, catalog rebuilt and
  validated (`OK: 0 errors, 0 warning(s)`). Phone-bridge results and two Rhino-only fixes are recorded in the
  `hongguoduanju` license decision below.
- **Context**: The user asked whether a source was possible after the `VnttsDownload` installer was reverse
  engineered and shown to scrape this site. `play-info` returned DASH with a `kid` for 18 of 18 sampled items, which
  Legado cannot play or merge, and the repo rule is to leave DRM alone.
- **Decision**: Read catalog data from the `_ROUTER_DATA` blob (brace-counting extractor, string-aware) and use the
  public JSON search API for Search only. Build the chapter list from `seriesDetail.vid_list` - locked episodes are
  simply absent, so the book carries only the 3-5 free episodes the server exposes - and resolve the media URL at
  open time: `legacy_play_info.main_url` first, then `fallback-play-info.main_url` (progressive 360x640 MP4,
  rejected when the URL contains `/video/public/`), otherwise a Vietnamese `[KHO CHAY]` / `[LOI]` message. Never
  sign a request or impersonate the mobile SDK. Generate the file with one Python script and `json.dump`.
  `customOrder: 102`, group `Video`, `enabledCookieJar: false`, `respondTime: 180000`, explore tabs labelled in
  Vietnamese because the site has no Vietnamese corpus.
- **Consequences**: Lane grows to 22 sources (374 011 B of JSON, aggregate 382 496 B, 1018 explore tabs, 239
  `@js:` blocks) and gains its first foreign-language video entry. The source is thin by nature - a few episodes per
  title - which is stated in the file comment so it is not mistaken for a rule bug, and stream URLs die after
  roughly 50 minutes, so cached books must re-resolve before playing.


### Decision: Keep `hongguoduanju` anonymous-only instead of riding the Vntts license server
- **Status**: Source installed on the phone through the bridge (`POST /saveBookSource`), five milestones measured
  on the real app; two Rhino-only defects fixed.
- **Context**: The user asked why the source stops at 5 episodes when the reverse-engineered desktop app plays the
  whole series. The app never queries `hongguoduanju.com` for that: `apps/desktop/main.js` routes every HongGuo
  call to the bundled Python backend (`mediaPost` -> `/v1/honggua/videos/resolve` with
  `{book_id, video_ids, level, fast}`), the backend is license-gated (`/license/status`, `/license/activate`) and
  talks to `https://vntts.site`, and it hands the renderer a `download_token`, not a playable URL. The series
  contract carries `trial_accessible_episode_count` and per-episode `trial_locked`, which the UI labels "Can mua
  ban quyen" - full access there is paid server-side access, not a scraping trick.
- **Decision**: Stay on the anonymous public path (3-5 episodes of live-action and AI drama; comic series are 403
  for guests) and report the block honestly in the chapter body. Do not reproduce the licensed resolve flow.
- **Consequences**: The source is thin by design. If the user later wants the rest, the legitimate route is their
  own HongGuo account cookie injected through `app.getVar`, which still cannot play anything the site serves as
  DASH with a `kid`. (Corrected by the next decision below: `app.getVar` does not exist in this fork's rule scope.)


### Decision: Unlock `hongguoduanju` through the shared cookie jar plus `loginUrl`, not source variables
- **Status**: Implemented, reinstalled on the phone (`save 200`, read-back `enabledCookieJar: true`,
  `loginUrl` kept, `loginCheckUrl` dropped), regression pass clean. Awaiting a real in-app login before the
  unlocked-episode path can be called verified.
- **Context**: The user pointed out that some titles are free yet still stop at 5 episodes. Re-measuring 14 series
  confirmed every one of them is `pay_type: 0` with `accessible_episode_cnt = 5`, so the ceiling is an account gate
  rather than a paywall, and no anonymous route enumerates locked vids (9 guessed endpoints 404, sitemaps contain
  zero `/player/` URLs, the player page's `videoList` is empty). Adding a cookie through a source variable failed:
  the measured `@js:` scope has only Rhino natives plus `java`, `Packages`, `javax`, `net`, `getClass`,
  `JavaAdapter`, `JavaImporter` - no `app`, `api`, `getVar`, `getCookie` - an undeclared `{{var}}` throws
  `ReferenceError`, and `POST /saveBookSource` silently discards `bookSourceVariable`, `variables` and
  `loginCheckUrl`. A device probe then showed the app's `httpbin.org/cookies/set` cookie visible to
  `java.get('https://httpbin.org/cookies')`, i.e. rule requests share the app's cookie jar.
- **Decision**: Turn on `enabledCookieJar`, point `loginUrl` at the homepage (the site has no `/login` route - the
  form is a modal) so the user signs in once inside the app, and let the existing rules inherit the session. Keep
  skipping DASH/`kid` material: a logged-in session that only yields DRM streams still ends at a clear message.
- **Consequences**: The source can grow past 5 episodes with no rule change, and no credential ever lives in the
  JSON. But behaviour now depends on user state, so measurements have to be taken twice (guest vs logged in), and
  the DRM ceiling is unchanged - if the site serves episodes 6+ only as DASH with `kid`, the source will report the
  block rather than play it.


### Decision: Expose site search sorting as labelled sub-sources in `searchUrl` instead of a rule or a variable
- **Status**: **Rolled back the same day.** Installed on the phone (`save 200`, read-back 1563 chars / 9 labels,
  search -> 48 books), but the user then searched on the real device and reported the order had not changed: this
  fork runs only the **first** URL of `searchUrl` and offers no sub-source picker in the search screen. Superseded
  by the next decision. The mistake was treating "the bridge parses the labels" as "the user can choose them".
- **Context**: The user sent a screenshot of the sangtacviet search page and asked why the source only ever shows
  recently-updated stories, and whether the site's "Luot doc tong" (total views) option could be selectable in the
  app. Measured first: `/io/searchtp/searchBooks` accepts `sort` together with `findinname`, and all nine values
  returned 48 cards with different leading books and different byte sizes, so the ordering is real. The candidate
  designs were a source variable, an explore tab that looks like search, and a multi-URL `searchUrl`.
- **Decision**: Use the fork's native multi-URL `searchUrl`: nine `Label::URL` entries joined by `&&`, keeping the
  old unsorted URL as the first entry so the default result order does not change. Labels are Vietnamese, because
  the label is app-side display text in the phone database, not repo prose.
- **Consequences**: Search-time sorting needs no rule logic, no variable and no login, and works on every source
  whose site accepts an ordering parameter - but only the first sub-source is exercised by the debug bridge, so each
  label has to be validated by a direct comparison against the unlabelled URL. It also makes
  `legado/books/sang-tac-viet.json` officially diverge from its `novela-md3` original, which the verbatim-copy
  provenance note in `legado/books/README.md` now records.


### Decision: Ship sangtacviet search sorting as keyword suffixes, with total-views as the new default
- **Status**: Implemented, installed on the phone (`save 200`; read-back `searchUrl` 719 chars, no `::`, no `&&`,
  66 explore tabs intact, `customOrder: 11`, `variableComment` untouched) and verified against the live site for four
  sort cases. Repo file 20 652 -> 20 578 B, `sources.json` rebuilt, `catalog.py validate` -> OK, 0 errors 0 warnings.
  Not yet confirmed by the user typing a `#tag` on a real keyboard.
- **Context**: The user wants search results ordered by total views, the way the site's own dropdown does, and
  reported that this APK cannot pick between several search sub-sources. Measured alternatives: labelled `searchUrl`
  (only the first URL runs), source variable in `{{}}` (ReferenceError even with a default value), client-side
  re-sorting of the returned cards (would only order within one page, not globally).
- **Decision**: Encode the choice in the keyword suffix (`#tong`, `#moi`, `#capnhat`, `#tuan`, `#ngay`, `#thich`,
  `#theo`, `#dau`, `#khong`) and resolve it with two `{{…}}` expressions inside `searchUrl`. When no tag is present,
  default to `sort=view`, because total views is what the user actually asked to see.
- **Consequences**: Works with no app feature, no extra source row and no login, and the same trick is reusable for
  every site with a search ordering parameter. Costs: the default order of this source changed (regression for
  anyone who liked "recently updated", now reachable with `#khong`), the suffix is undiscoverable unless documented,
  and `bookSourceComment` plus the docs now carry the tag table as the only user-facing manual.


### Decision: Build the twkan explore lane from on-device probing instead of giving up on Cloudflare
- **Status**: Implemented and installed on the phone (`save 200`); nine explore keys return books, page 2 differs from
  page 1, and the Info -> Toc -> Content chain runs end to end (one book has 1742 chapters). Search re-checked after
  the overwrite: 20 results for the site's own keyword. Repo now carries `legado/books/twkan.json` (6 997 B, 25 tabs)
  as the 23rd source. Not yet confirmed: the user actually opening the Explore tab in the app.
- **Context**: The user reported that the already-installed `twkan.com` source has no Explore at all - the source had
  `enabledExplore: false` and an empty `exploreUrl`. Direct fetches from the sandbox return 403 from Cloudflare for
  every User-Agent tried, so the usual loop (download HTML, build an offline fixture harness, then install) was
  unavailable.
- **Decision**: Treat the phone as the only crawler: temporarily rewrite `ruleExplore.bookList` as a one-line `@js:`
  returning a single-element `ArrayList` of `String(result)`, plus regex/substring probes in the other fields, and
  read the page structure out of the WebSocket debug log. Once the listing contract was known
  (`/novels/<type>/<class>/<status>/<page>.html`), ship a pure-CSS `ruleExplore` and 25 explore tabs grouped into
  three rows via `layout_wrapBefore`, leaving the existing search/bookInfo/toc/content rules untouched so the user's
  shelf keeps working.
- **Consequences**: A source that the sandbox cannot reach is still fully reverse-engineerable, and adding Explore to
  an installed source does not require rewriting it - which matters because changing `bookSourceUrl` would orphan the
  shelf. Costs: every measurement costs a round trip to the phone and a `--save`, log lines are truncated around 300
  characters so several probes are needed per page, the first tab of a visual group is a real tab so group labels
  must carry the tab's own meaning or the UI shows duplicate chips, and the HTTP save channel silently rewrites a
  Chinese `bookSourceName` to the domain label (`Twkan`), so the repo carries that ASCII name and the user's old
  display name is gone until edited by hand in the app.


### Decision: Translate the alicesw source that is actually installed, and strip every decorative icon from it
- **Status**: Implemented, installed on the phone (`POST /saveBookSource` 200) and mirrored into the repo as
  `legado/books/alicesw-com.json` (44 448 B, 28 keys) - the 24th source. Device run after install: Search 20 results,
  one dynamic Explore tab 20 books, Info -> Toc (13-14 chapters) -> Content intact, all labels Vietnamese with no
  pictographs. Not yet confirmed: pressing the login button itself after the label rename, and the hot-tags block
  (its endpoint answers 404).
- **Context**: The user asked to translate `alicesw.com` into Vietnamese "the source that is in the APK" and to
  translate the login screen too, then added that the icons on the category chips and the login screen are unwanted.
  The repo copy `alicesw.json` is a different, simpler build of the same domain (the `.tw` variant), so translating
  the file on disk would have produced something the user never sees. The installed build is the rich one: `jsLib`
  plus a 25-item `loginUi` plus a 14 333-character `loginUrl`, with `ruleBookInfo.init` caching the book payload.
- **Decision**: Dump the installed source back out of the app database over the bridge, translate it with a literal
  replacement table that aborts when any expected string is missing or appears an unexpected number of times, remove
  pictographs per string literal rather than per file, and keep Chinese lookup keys intact behind a new `ASW_vi`
  dictionary so no functional surface (URL, API path, JSON key, regex, split separator) changes. Save the result as a
  new file instead of overwriting `alicesw.json`, and deliberately leave `kind` chips untranslated because tapping a
  chip sends that exact text back as a search keyword.
- **Consequences**: The repo now mirrors a device-only source for the first time, which means one book source file is
  no longer traceable to `hongtrantiende/novela-md3` and the character-exception table had to grow (113 characters,
  110 of them lookup keys that never render). It also fixed two latent bugs found while reading the code (a completion
  flag that only checks `publish_status`, and a dead `/api/v1/search/hot` endpoint swallowed by try/catch). Costs: the
  Vietnamese label is now load-bearing in three places at once, so any future edit to `loginUi`, `loginUrl` or
  `ruleBookInfo.init` must keep the three label sets identical; and the translated source diverges from upstream
  permanently, so upstream fixes can no longer be copied in wholesale.

## 2026-12-08
### Decision: Rebuild the sangtacviet lane from the installed database row, then drop the login form it was built with
- **Status**: Implemented and installed on the phone (`POST /saveBookSource` 200). Device run after install: Explore
  answers 67 tabs with `C0 = Chưa đăng nhập` first, Search 48 results, Info -> Toc (1 199 chapters) -> Content intact.
  The login screen now renders 5 items and no credential fields: "Mở web để đăng nhập" (full row), "Kiểm tra đăng
  nhập" and "Đăng xuất" (one shared row, sized by content), then two `select`s - "Ngôn ngữ đọc" (Việt / Trung) and
  "Tên miền". An earlier
  round of the same lane
  did carry an account field, a password field and a login button (9 items, 39 416 B); that was removed once the
  captcha gate was measured, because a form that can never submit is worse than no form. The repo copy
  `legado/books/sang-tac-viet.json` (38 085 B) is a mirror of the database row, not of the old `sangtacviet.com`
  build. Not confirmed: a visual check of the in-app browser window by the user.
- **Context**: The user asked for two things in a lane they use every day - the `alicesw`-style account status row at
  the top of Explore (character name plus realm when signed in, one chip when not), and a login screen where they type
  account and password and press a button, instead of the single "open browser" control that was there. The first
  attempt was built on the repository file, whose `bookSourceUrl` is `https://sangtacviet.com`; that source is not the
  one on the phone, and the installed row (`http://14.225.254.182`, V4 build) differs in 15 of 25 fields. The third
  round added two rules from the user directly: a status that cannot be read counts as signed out, and the screen
  should be web-login only, with the session-clearing button labelled just "Đăng xuất". A fourth round replaced the
  two language buttons with a single "Ngôn ngữ đọc" dropdown, because the user reads that as a setting, not an
  action. A fifth round asked for "Kiểm tra đăng nhập" and "Đăng xuất" to sit side by side, which they already were
  on paper (`layout_flexGrow: 1` + `layout_flexBasisPercent: 0.5` each) and were not on the screen: the login
  container is a wrapping flexbox that charges an 8 dp divider between items and 3 dp margin around each one, so
  0.5 + 0.5 is always over budget and the second item is pushed to a new line before grow or shrink can act.
- **Decision**: Take the installed row as the only base, port the feature into it, and keep the JSON array of 66
  explore tabs inside a new `@js:` block that derives the domain from the saved `server` field and prepends status
  chips with empty URLs. Build the form first and delete it after measuring: the site answers `captcha` before it
  checks the password, so no pure-HTTP login is possible and the captcha can only be solved in the app's own browser.
  `login()` (what the app's own submit button calls) is now "check, and open the browser if the check fails";
  "Kiểm tra đăng nhập" checks without opening anything; "Đăng xuất" calls the site's own `ajax=logout` and then
  `source.removeLoginInfo()`. The dropdown is persisted by the app into `loginInfoMap` (proven by `server`) and
  mirrored by `putLoginInfo(JSON.stringify(...))`, because `java.put` is per-analysis scratch space; both `login()`
  and `STV_check()` write it, and `STV_out()` re-writes `{server, lang}` after clearing the map. Do not fake a silent
  success, do not embed a captcha the engine cannot render, and do not call engine functions that were never
  verified. For the row layout: drop the percent basis on those two buttons and keep `layout_flexGrow: 1`, so the
  line is packed from intrinsic widths instead of an arithmetic 50% that ignores dividers and margins; reserve
  `layout_flexBasisPercent: 1` + `layout_wrapBefore: true` for items that are meant to own a whole row.
- **Consequences**: One more book file is a device mirror, so the character-exception table had to grow again and the
  lane can silently drift from the phone a second time; the README states that the file is a database mirror and must
  be dumped before being edited. Login for this site is browser-only, which is honest but not what the user hoped
  for, and it also means no plaintext password is written into the app database any more - the last stored copy
  disappeared when `putLoginInfo` replaced the whole map. Explore tab count is now dynamic, so the static-tab metric
  no longer covers this source (0 static / 67 dynamic). Costs: two long `@js:` blocks (9 201 and 6 361 characters)
  plus a 12 327-character `ruleContent`, all of which only the phone can fully exercise, and a status row that can
  only be as good as the profile page it can fetch. UI layout is the one part the debug bridge cannot measure: it
  returns book data, so a row-packing change rests on the app's layout code plus the user's own screenshot or word,
  and is not "verified" in the same sense as the rules are.

### Decision: Split `sangtacviet` into two fixed-language sources instead of fixing the language dropdown
- **Status**: Approved & Executed (08-12-2026), installed on the phone and mirrored in `legado/books/`.
- **Context**: The user reported that picking "Tiếng Việt" in the login screen still sometimes produced Chinese text.
  Two layers were measured on the device. First, the label lookup in `ruleContent` tried
  `source.getVariable()` before `loginInfoMap['lang']` and `java.get('stv_lang')`, so any stale value in any of those
  channels outranked the dropdown the user had just set. Second and decisive: the app keeps the site's
  `transmode=chinese` cookie in its cookie jar **keyed by host**, and a rule cannot delete it - `java.clearCookie`
  does not exist in this fork, writing `document.cookie='transmode=;max-age=0'` inside `java.evalWebView` left
  `java.getCookie(host)` byte-for-byte unchanged (WebView and jar are separate stores: the WebView held `PHPSESSID`
  and `_ac` but no `transmode`), and sending an explicit `Cookie: ... transmode=;` header loses because the app
  appends the jar cookies after the header. Chinese share stayed at 79% after both attempts.
- **Decision**: Stop trying to win the cookie and publish two sources with fixed behaviour: `sang-tac-viet.json`
  (Vietnamese, base `https://dns1.stv-appdomain-00000001.org` first, dictionary applied) and
  `sang-tac-viet-cn.json` (Chinese, `bookSourceUrl` `http://14.225.254.182/zh`, no dictionary block). The extra path
  segment is enough for Legado to treat them as separate database rows with separate `loginInfoMap`, while the cookie
  jar stays shared per host, which no longer matters because each source wants one fixed mode. The Vietnamese source
  additionally rotates mirrors: it measures the CJK ratio of every candidate response, keeps the least-Chinese body,
  blacklists any host above 20% for the rest of the request, retries up to 3 times, and falls back to the best body
  rather than throwing, so genuinely untranslated books still open. `variableComment`, the `lang` key and the language
  `select` were deleted from both files (25 keys to 24), and every rule URL in the `/zh` source had to be absolute.
- **Consequences**: The user can no longer pick the wrong language by mistake - the choice is now which row to open.
  The lane gained a 25th book file and one more `@js:`-driven source, so `sources.json` grew to 488 672 B and the
  inventory, README tables and skill laws 10-11 in `references/03-fields.md` (cookie jar is per-host and immutable
  from a rule; two sources for one site means two `bookSourceUrl`s) had to be rewritten. Cost: one extra long
  `ruleContent` (10 430 characters) to maintain, and a Vietnamese chapter that the mirrors serve only in Chinese now
  renders Chinese text instead of failing loudly - visible in the `OUT ... cjk=` log line rather than as an error.

### Decision: Stop the sangtacviet login button from auto-opening the in-app browser

- **Context**: The user reported that every tap on the source's default "Login" button pushed them into a
  "system verification" screen they could not dismiss ("moi lan bam dang nhap no ra cai xac thuc he thong").
  Reading the site needs no account at all, so the screen was pure friction.
- **Decision**: `login()` now calls `STV_check(false)` instead of `STV_check(true)`: it saves the domain `select`,
  checks the session, reports the outcome in a toast, and stops there. The browser still opens, but only when the
  user taps the explicit "Open the site to log in" button. The new toast wording says plainly that reading works
  without an account, so the verification wall can be ignored.
- **Evidence** (single measurement pass, 2026-12-08): `GET http://14.225.254.182/` -> 200, 94258 B, containing
  `<form id="loginform">` whose `loginstv()` branches on `responseText == "captcha"` into
  `ui.captcha.open("login", "cloudflare")`; `stv.ui.js?v=1.292` is 154581 B and loads
  `https://challenges.cloudflare.com/turnstile/v0/api.js`, which is the wall in the screenshot. A pure HTTP login is
  impossible from the server side: `POST /index.php` with `ajax=login&ngmar=lgin&username=<missing>&psw=<x>` plus
  `Content-Type: application/x-www-form-urlencoded` returns 200 with a 7-character body `captcha` (and sets
  `PHPSESSID`); the same body without that header returns 200 with 11300 B of HTML, and adding `cfToken=abc` still
  returns `captcha`. Side findings: `http://14.225.254.182/zh` now returns 404, as do `/zh/danhsach`, `/danhsach` and
  `/sach/1000000`, and `sangtacviet.com` resolves to 103.82.20.93 rather than 14.225.254.182 - harmless, because
  `/zh` appears exactly once in the Chinese source JSON, in `bookSourceUrl`, which is only a database-row identity.
- **Consequences**: Both files grew by 20 B (`sang-tac-viet.json` 38004 -> 38024, `sang-tac-viet-cn.json`
  34528 -> 34548) and `loginUrl` by 10 characters each (5724 -> 5734, 5725 -> 5735); `exploreUrl` (9201) and
  `loginUi` (596) were untouched, so `books/` is 478901 B and `sources.json` 488712 B, reproduced byte-for-byte by
  `catalog.py build` with `validate` reporting 0 errors / 0 warnings. Only the Chinese source was written back to the
  phone (`POST /saveBookSource` -> 200 `isSuccess:true`, readback `loginUrl` 5735 characters, `STV_check(true)`
  count 0) because `GET /getBookSources` showed the user had cleaned the list down to 2 rows. Trade-off: a user who
  genuinely needs a VIP session now has to press one more button, and the login path through the in-app WebView
  still depends on Cloudflare accepting that WebView.

### Decision: Treat the vBook encrypted video plugin as unreadable, and measure the same site for a Legado source instead

- **Context**: The user asked to take `https://www.vbookext.me/api/registry/vbook-dfa74854.json`, decrypt it, and use
  it as the video source ("tai ve giai ma ... lam nguon video bang nguon nay").
- **Decision**: Do not attempt to break the packaging. Fetch and read it as far as it goes, record what the protection
  actually is, and spend the effort on the equivalent Legado source for the same catalogue (`hongguoduanju.com`).
- **Evidence** (single pass, 2026-12-08): the registry is 735 B and points at `hongguo` plugin.zip, 258074 B, holding a
  1348 B `plugin.json` (metadata only: `type: video`, `encrypt: true`, a `regexp` for `/player/<digits>/<id>`, the
  quality ladder 1080p/720p/540p/480p/360p) plus 30 `src/*.js` files that are ciphertext - the only readable tokens are
  the placeholder map `x0P1Xx/+`, `x0P2Xx//`, `x0P3Xx/=`. The public mirror `duongden/vbook` ships only the same
  `plugin.zip` with no crypto code; `faea726/vbook-extension-maker` contains no crypto keyword at all (it only packs);
  `vbook-rule-tester-0.4.0.vsix` (`extension.js` 33446 B) is the same story. The real decrypt pipeline is published in
  `xycvip/HongGuoAPI`: `index.json` (557 B) declares `encoding "br+aes-256-cbc"`, `cipherSha256 17a65c06...`,
  `plainSha256 e83741ff...`, version `v1.0.31`; `output/main.br` is 216053 B with magic `HGJS`; and the workflows state
  that the AES key is `SHA256(SCRIPT_KEY)` where `SCRIPT_KEY` is a 9-digit PIN kept in a private GitHub secret. With no
  key there is nothing to decrypt, and brute-forcing 10^9 PINs is out of scope. Format is a second wall: a vBook plugin
  is JavaScript (`function execute(url,page)` returning `Response.success(...)`), while Legado runs declarative rules
  plus `@js:` Rhino snippets, so a registry file cannot be converted directly.
- **Consequences**: The user gets a working video source for the same site instead of a decrypted blob, and the repo
  records the protocol facts (endpoint names, quality ladder, expiry) that the plugin metadata did expose. What is now
  known about vBook itself: plugin format, packaging tooling, and the existence of the public `HongGuoAPI` mirror that
  carries already-decrypted output for anyone authorized to use it.

## 2026-12-09
### Decision: Measure the `java.get` contradiction instead of editing whichever document looked wrong

- **Context**: `legado/skill/references/03-fields.md` claimed `java.get` returns a string, while `experience.md` §33
  and `references/06-device-bridge.md` §G claimed `java.get(url, headers)` returns Jsoup's `Connection.Response` and
  that a three-argument form exists. Both were written as on-device measurements, on different days, and the previous
  session could not re-check because the phone bridge was down. Leaving the contradiction in place meant the next
  agent could pick either behaviour and write a rule against it.
- **Decision**: With the bridge up again, spend one probe cycle on it rather than reasoning from the sources: install
  a temporary throwaway book source through `POST /saveBookSource`, run a single `@js:` block that calls every
  argument shape against known httpbin fixtures (200, 404, `/html`, `/delay/1`, and `127.0.0.1:1` as the refused-port
  control), log the observed type and timing for each, then delete the probe row and re-measure the source list.
- **Outcome**: Both documents were half right. Argument count decides the return type. The probe also overturned two
  side claims - the receiver is `AnalyzeRule`, not `JsExtensions`, and non-2xx never reaches `statusCode()` because it
  throws first. Numbers and the exact table went to `legado/skill/experience.md` §34.
- **Guardrail kept**: writing to the user's database needed their explicit agreement beforehand, the probe used a
  reserved invalid `bookSourceUrl` so it could not overwrite a real source, and the database was returned to its
  baseline of 17 sources / 764150 B in the same session.

## 2026-12-10
### Decision: Keep the film-site hardening notes in the repo, under a new `docs/phim/` lane

- **Context**: Two write-ups were produced outside the repo for the user's running film site: a 10-layer
  anti-scraping playbook and a status table of 16 findings, each with current state, the fix, and what the fix buys.
  They were delivered as loose files, which meant the next session had no way to find them or to re-check the numbers
  against the site.
- **Decision**: Store both verbatim under `docs/phim/` rather than folding them into the legado lane. The repo is a
  Legado source workshop; the film site is a separate system with its own stack, so it gets its own documentation
  folder and its own rows in `docs/README.md` and the root index.
- **Outcome**: `docs/` went from 6 to 8 files. The measurement method is stated inside the docs: everything there was
  read passively from the client side - response headers, public endpoint JSON, and the three JavaScript files the
  page ships - which is equivalent to what F12 shows. Six items could not be confirmed that way (server-side authz on
  `prepare`, VIP gating on `export`, session binding of an already-prepared playlist, whether any code path still
  reads `hg_admin_token` or `x-token`, app-level rate limiting, and the session cookie flags) and are listed as
  open questions instead of results.
- **Guardrail kept**: no write endpoints were called during the survey, so the user's server did no real work on our
  behalf; no credentials or bridge URLs are stored in these docs; the site's public IP appears only inside
  `docs/phim/`, which `docs/README.md` now flags.
## 2026-12-11
### Decision: Build the `truyendich.me` source on its JSON API, and treat the device as the only honest tester

- **Context**: The user asked for a new Legado source for `https://truyendich.me` (target book
  `/doc-truyen/pho-la-chi-chu`). The site is a Next.js app: search results and book pages arrive as SSR HTML, but
  the list pages (`/danh-sach/*`, `/the-loai/*`) answer `?page=2` with the **same** set of `bookUrl` values as page
  1, which is exactly the symptom the user reported ("swiping down loads nothing more"). The real pagination lives
  in the client layer: `/api/lists/<x>?page=&size=` and `/api/categories/<slug>?page=&size=`, read out of
  `app/the-loai/[slug]/page-9a442751c3c23d59.js`.
- **Decision**: Keep search and book info on HTML (cheap, correct), move all 26 explore tabs onto the JSON API
  with a `THE LOAI` divider row, take the table of contents from `/api/novels/<slug>/chapters?page=&size=200`
  (server ceiling, so fan-out through `nextTocUrl`), and make `ruleContent` an explicit fall-through chain: AI
  edition JSON -> `?edition_type=convert` -> SSR HTML limited to `#original-content-tab` -> empty.
- **Deliberately not done**: The site raises a `trust_challenge=verify_now` gate plus a `mystic-cipher` block after
  a few dozen requests per IP (measured on the phone at chapter 863: convert body 565 B, HTML 70 711 B, text region
  29 chars), and the sandbox now gets 429 on chapter endpoints. We do not solve captchas, do not rotate to defeat
  the gate, and never call `/api-stream/translate-ai`, because that endpoint starts a paid translation job on the
  site's quota. A chapter that hits the gate returns empty and the reader retries later.
- **Outcome**: `legado/books/truyendich.json` is the 27th book source (12 188 B, 21 keys, 27 tabs, 10 `@js:`
  blocks). Offline harnesses: Node 43/43, Python 29/29. Device measurement of all five milestones: search `pho la`
  24 books, info `2454 chu`, toc 2454 chapters over 13 API pages, content 12 392 chars, explore 40 cards per tab
  with real paging. `sources.json` regenerated to 27 entries and `catalog.py validate` reports 0 errors, 0 warnings.
- **Reusable laws** (written into `references/`, detail in `experience.md` §35): a JSON value reaching `@js:` can be
  a `java.util.List` rather than a string; header values built by `+` are `ConsString` and throw
  `ClassCastException` inside `java.get`, which a `try/catch` around a fall-through chain swallows silently, so every
  `catch` must `java.log`; and an SSR page that ignores `?page` must be measured, not assumed.
- **Also on 11-12**: the film-site hardening notes were already committed; a side request to fix the scroll bug on
  the translation screen was withdrawn by the user ("wrong chat session") and no app code was touched.
## 2026-12-12
### Decision: Build Explore for the loopback source from keyword tabs, not from the app's own feed route

- **Context**: `legado/books/novel-sound.json` (the 28th book source, added 11-12) reads a Flutter app's
  in-device HTTP API at `127.0.0.1:18921` instead of a website. It shipped with `enabledExplore: false` because the
  app advertises only four read routes, and the user then asked for an Explore tab anyway. The app does have a real
  feed route, `/api/v1/recommend/homepage?tab_type=&offset=&session_id=`, and `DEVELOPMENT.md` also documents
  `/api/v1/search?query=&tab_type=` plus `books/{id}/detail|related|tones|reviews`, but no category or ranking
  endpoint exists at all.
- **Decision**: Keep the app's feed route out of the source and build Explore from **24 keyword tabs** that call the
  exact same route search already uses - `/api/v1/search/fanqie?query=<pct>&offset={{ (page - 1) * 10 }}` - grouped
  under **3 divider rows** (three Vietnamese section labels, written with diacritics) using the `style.layout_wrapBefore`
  + `layout_flexBasisPercent: 1` pattern proven on `truyendich`. `ruleExplore` is a verbatim copy of `ruleSearch`.
  Keywords are stored **percent-encoded** in the URL and tab titles are **Vietnamese with diacritics**.
- **Deliberately not done**: `recommend/homepage` measured 296 179-702 352 chars per page, books nested three levels
  deep at `$.data.tab_item[7].cell_data[0].cell_data[0].book_data[1]`, `tab_type=5` and `8` returned no `book_data`
  at all, and `next_offset` / `session_id` are absent at the `data` level, so there is no honest cursor to paginate
  on. Roughly 300-700 KB per Explore page for a phone-side source is not worth it when the keyword route costs ~16 KB
  and pages correctly.
- **Outcome**: `exploreUrl` array of 27 entries, file 9 623 B, 19 keys, 6 `@js:` blocks, 0 bytes outside ASCII.
  Device measurement 12-12 through the bridge: 24/24 tabs returned 10 books (the "completed" tab returned 9),
  `has_more=true`, and `offset=10` / `offset=20` did not repeat page 1 (`same1=false, dup1=false`). Three full
  Explore -> Info -> Toc -> Content chains: 10 books -> 963 chapters -> 2 289 chars / 40 lines; 10 books ->
  1 086 chapters; 9 books -> first book has exactly 1 chapter and content still resolved. Offline harnesses moved to
  Node 36/36 and Python 46/46. `sources.json` rebuilt to 28 entries, `catalog.py validate` = 0 errors, 0 warnings.
  Device DB cleaned back to 7 sources / 165 162 B with 0 probe rows.
- **Reusable laws**: (1) a repository rule that bans CJK in added lines is not a blocker for a source whose search
  vocabulary is Chinese - percent-encode the payload and keep the file ASCII; (2) unlike `bookSourceName`, Vietnamese
  diacritics survive `POST /saveBookSource` intact, so tab labels can be localised while Chinese labels cannot;
  (3) a loopback source inherits the host app's lifecycle, so the app-in-foreground condition has to be written into
  `bookSourceComment` and `checkKeyWord` must stay unset.
### Decision (follow-up same day): rebuild Explore from the real category route and add relatedBooks

- **Context**: the 12-12 morning pass concluded "no category or ranking endpoint exists at all" from a handful of
  guessed paths. That conclusion was wrong: `GET /api/v1/category` answers **83 708 B** and `data` carries
  `down_category` with exactly **194** real categories plus a `rule` block. The screen the user pointed at also
  showed a related-books block the source did not fill.
- **Decision**: generate `exploreUrl` from the **194** fetched categories (grouped by `rule.dim` into **4** divider
  rows of **54/94/25/15/4/2**) instead of hand-picked keywords, and add `ruleBookInfo.relatedBooks` as a **static
  JSON array of 3 modules** (category / author / tag) whose URLs are built from the `book` binding.
- **Deliberately not done**: dropped the 4th module (second tag) after measuring the tag-count histogram over 24
  detail payloads (**1:5, 2:7, 3:3, 4:4, 5:4, 6:1**) - only 12/24 books have a third tag, so a tag2 row is dead more
  often than not. `/api/v1/books/{id}/related` returned **93 B** (empty) and `rank` / `categories` /
  `books/category` are **404**, so modules must be synthesised from search.
- **Outcome**: file **9 623 B** -> **45 398 B**, still **19** keys, `@js:` blocks **6** -> **7**, `exploreUrl`
  **32 060 B**, **202** entries = **197** tabs + **5** group rows, **202** distinct labels, NFC-stable,
  **0 bytes outside ASCII**. `relatedBooks` is **718 chars / 729 bytes**. `kind` no longer costs an extra request:
  it is one pure `@js:` block reading the detail body, measured **8 labels / 62 chars**, **6 / 55**, **5 / 46** on
  three books. Device measurement: **194/194** tabs x **10** books = **1 940**, and 3 books x 3 modules = **9/9**
  returns of 10 books with **0** exceptions and **0** relatedBooks errors; Explore chain **29** returns of 10 books,
  **1** empty, **0** failure. Offline harnesses now Node **58/58** and Python **63/63**. Device DB back to
  **7 sources / 238 592 B** after deleting **17** probe rows; the `novel-sound` row is **45 307 B**.
- **Reusable laws**: (1) never conclude a route is missing from a guessed-path probe - list the router's prefix
  surface first; (2) `relatedBooks` is parsed as an array by Gson, so any string form fails with
  `Expected BEGIN_ARRAY but was STRING` and dynamic logic has to move into the `{{ }}` of each module URL;
  (3) inside those URLs `book` and `page` are usable bindings, `result` is null and `baseUrl` is `bookSourceUrl`
  (`java.get(baseUrl)` therefore fetches the source root, not the detail body); (4) `||` binds looser than `&&`, so
  `a||b&&@js:` silently skips the JS whenever `a` is truthy; (5) prefer the field that is actually trustworthy
  (`creation_status` 4/1) over the one that is always constant (`is_platform_ongoing`).

## 2026-12-13
### Decision: Patch the installed `banshanren` source from its DB row instead of rebuilding rules, and take every filter value from the site's own HTML

- **Context**: the user swapped the bridge (new tunnel URL, new password, device now serving **9** sources /
  **255 956 B**) and then corrected the target site: the live source is `https://www.banshanren.org`, **already
  installed in the app**, and the ask is exactly "rename the source and add tabs". The DB row is Chinese-labelled
  (`bookSourceName` 6 chars, `bookSourceGroup` 2 chars) with `exploreUrl` holding only **16** tabs. An earlier
  survey of the `.com` sibling was discarded: `.com` and `.org` share nothing
  in markup (`div#rtext` vs `chapter_content_box`, `article.ed-book` vs `ul.novel_list`), so all of that evidence
  was for the wrong host.
- **Decision**: pull the running object with `GET /getBookSource?url=https://www.banshanren.org` (**6 774 B**,
  **23** keys) and touch only `bookSourceName`, `bookSourceGroup`, `bookSourceComment`, `exploreUrl`; keep all five
  rule blocks byte-identical (they carry **3** `<js>` blocks: `script#chapter-data` TOC, longest-chapter split
  `..._<n>.html`, last-chapter label). Derive the Explore vocabulary from the pages themselves - the `/list/` filter
  bar and `/rank/` select options - rather than guessing slugs, and measure one request per tab before writing a
  label.
- **Measured facts that shaped the tab set**: `/list/` accepts **30** `genre` values (0-29), **3** `status`,
  **4** `length`, but only **4** `order` values; **13** guessed `order` values all returned the byte-identical
  default page (**40 448 B**, same first book), so the sort row has 4 tabs and no more. `/rank/` has **5** boards of
  **60** books, accepts extra `genre` + `status`, and **ignores `page`** (`board=new&page=2` = same 60 ids), so
  ranking tabs stay static. Sparsest tabs measured: `genre=23` **10**, `genre=21` **13**, `genre=27` **19**,
  `genre=2` **21**, `genre=8` / `17` / `26` **22**; deepest filter `genre=0` = **183** pages.
- **Deliberately not done**: two site categories that sexualise children (`genre=18`, `genre=20`) are excluded from
  the tab list even though the site publishes them, and the reader-facing labels are Vietnamese rather than the
  site's Chinese ones, which also keeps every added line inside the repo's character rules.
- **Outcome**: new file `legado/books/banshanren.json` **13 564 B**, **23** keys, **3** `<js>` blocks,
  **0** bytes outside ASCII (Vietnamese labels and the only **4** Chinese characters, inside
  `ruleContent.nextContentUrl`, are stored as `\uXXXX` escapes), `bookSourceComment` **1 719** chars,
  `exploreUrl` **6 633** chars = **46** entries = **41** tabs + **5** group rows. `catalog.py build` now aggregates
  **29** sources; `validate` reports **0 errors, 0 warnings**. Device run through the new bridge: save **200**,
  Search **20** books, Info -> Toc **122** -> Content with `nextContentUrl` `_2.html`, second book Toc **2 048**,
  Explore `genre=7` **24** books, Explore `board=goodnum` **60** books. Device DB after save: **10** sources /
  **270 882 B**, this row **12 654 B**.
- **Reusable laws**: (1) for a source that already runs on the device, the DB row is the input - rebuilding rules
  from a site survey invents a second, worse source; (2) an "invalid" query value on this CMS class is silent, not
  an error: compare byte size and first item id against the default page before trusting a guessed parameter;
  (3) a list endpoint that ignores `page` must be encoded as a static tab, otherwise the reader appends the same
  cards forever; (4) unlike the `twkan` case, a Latin `bookSourceName` chosen in the file survives
  `POST /saveBookSource` unchanged, as do Vietnamese labels; (5) two hosts under the same brand can be unrelated
  software - never carry selectors across a `.com` / `.org` boundary.

## 2026-12-14
### Decision: Build `languoduanju` as a video source with path-paging JS expressions, and keep every Han character out of the generated aggregate

- **Context**: the user asked for a source for `https://sysu.hawtpmjpx.cc/`. The site is not a novel site: it is an
  adult short-drama / BL video portal (Chinese UI, `meta rating=adult`, `ll-api-base` pointing at
  `api1.languotv.com`), so the source had to be `bookSourceType: 4` and modelled on the two existing video sources
  (`hongguoduanju`, `topxx`). Every selector below comes from cached HTML measured the same day, not from a guess.
- **Measured facts that shaped the source**: lists are server rendered, `div.llb-cell` gives exactly **17** cards on
  every one of the **28** tabs (`h3` title, `a.ll-card__body@href`, `img@data-src` with a `#fb=` fallback suffix,
  `.ll-card__tags span`, `.ll-card__score`, `.ll-card__ep`). Paging is path based: `?page=2` and `?p=2` return the
  **same** first three ids as page 1 (993109, 993108, 993098) while `/duanju/2/` returns different ones (992926,
  992925, 992924), and `/duanju/1/` is **404** (5/5 tries). Depth measured by binary search: `duanju` **17** pages,
  `gv` **146**, `original` **12**. Search is `GET /search/video/<kw>/`, **not** paged (`/2/` = 404) and matches only
  a literal substring of titles, so the two-Han keyword returned **17** results while every pinyin/ASCII keyword
  returned **0**. Play pages embed `<script id="videoInitialData" type="application/json">` where `videoSrc` equals
  `epPlaySrcs[ep]` (checked at ep = 1, 2, 3) and `data-total` on `<main>` counts episodes; `/video/993119/ep-2/` is
  **404** because that title has one episode. The signed m3u8 answers **200** with `#EXTM3U` +
  `#EXT-X-KEY METHOD=AES-128` and still **200** when refetched **496** s later (`auth_key` equals the page generation
  hour, delta **0** s); the cover image is **200** / **197 696 B** with an hour-rounded `auth_key` (**+6 542** s).
  No cookie, no login.
- **Decision 1 - inline JS expression for paging**: every tab url is `BASE + {{page==1?'':page+'/'}}`. The device
  proved the app evaluates the expression (log line fetched `https://sysu.hawtpmjpx.cc/duanju/`, not the literal
  `{ ... }`, and returned **17** books), which retires the old assumption that a site whose page-1 path 404s cannot
  have paging tabs. Written into `references/05-explore-search.md` section B.
- **Decision 2 - content exclusions**: the two slugs `xiaoyuan` and `youth` (school / very young framing) stay out
  of the tabs even though the site publishes them and they measure **17** cards per page; the GV groups keep their
  pinyin slugs as labels because the Han meaning of each slug was not verified, and inventing a Vietnamese label
  would be worse than an honest transliteration.
- **Decision 3 - drop the three ranking pages**: `/ranking/`, `/ranking/week/`, `/ranking/month/` carry **0**
  `div.llb-cell` in the body and only **18/14/11** entries inside an `ld+json` `ItemList`, so they cannot share the
  rule set used by the other tabs.
- **Decision 4 - Han characters must not reach the aggregate** (taken while clearing the character gate for this
  commit and the pending `banshanren` one): the repo forbids Han in any added diff line. `scripts/catalog.py` dumps
  `sources.json` with `ensure_ascii=False`, so a value escaped at the JSON layer (`\u672c`) still appears as real
  Han in the generated aggregate - **6** such characters were flagged. Fix: `banshanren` rewrites the **4** Han
  literals of `ruleContent.nextContentUrl` as unicode escapes **inside the JS regex itself** (two backslashes in the
  file, one after JSON decode, QuickJS resolves them back), and `languoduanju` simply drops `checkKeyWord` because
  that keyword cannot be ASCII. Re-measured on the device the same day: `banshanren` content page still resolves
  `.../383844_2.html` with **2** pages per chapter and its DB row stays **12 654 B**; `languoduanju` saves **200**
  and reads back `customOrder` **105** with a **11 432 B** row, Search **17**, Info -> Toc **6** -> m3u8, Explore
  `gv/` **17** and the expression tab **17**.
- **Outcome**: `legado/books/languoduanju.json` **12 881 B**, **23** keys, **6** `<js>` blocks, **0** bytes outside
  ASCII (**373** escapes), `bookSourceComment` **2 866** chars, `exploreUrl` **3 652** chars = **33** entries =
  **28** tabs + **5** group rows, `customOrder` **105** (103 was already held by `truyendich`). `banshanren.json`
  **13 568 B**. Catalog: **30** book sources, `validate` = **0 errors, 0 warnings**, `sources.json` **584 868 B**
  with **621** Han chars left, **0** of them from the two newest sources. Lane totals re-measured: `legado` **67**
  files / **1 095 008 B**, repo **95** files / **56 029 429 B**.
- **Reusable laws**: (1) a paging site can be a path-paging site with a missing page-1 URL - `{{page==1?'':page+'/'}}`
  is the generic answer once the bridge confirms the expression is evaluated; (2) JSON-layer escapes do not protect
  generated artifacts, so escape at the layer the consumer parses; (3) a media source is only as good as its signed
  URL TTL, so measure the refetch delay (**496** s here) before claiming the source works offline; (4) search
  behaviour decides `checkKeyWord`: if only Han matches, leaving the key out is cheaper than breaking the gate.

### Decision (follow-up same day): decrypt the CDN covers inside `coverUrl` instead of leaving the shelf empty
- **Context**: after `languoduanju` shipped, the user reported every Explore tab rendering without artwork.
  The bridge log proved the rule itself was fine - the app printed the real `data-src` URL - so the fault was
  downstream: `pic.hfdqcn.cn` answers 200 with `Content-Type: binary/octet-stream` and leading bytes
  `fa749cc2`, i.e. an AES-128-CBC ciphertext. The site decrypts in the browser through
  `static/web/js/plugins/crypto-worker.js` (**194 317 B**) using the static key `f5d965df75336270` and iv
  `97b60394abc2fbe1`; `auth_key` is decorative (an expired key returns byte-identical bodies).
- **Options weighed**: (a) decrypt in JS and hand Legado a `data:` URI, paying a fetch plus AES for every card;
  (b) leave covers blank and document it. The user chose (a) after seeing the cost figures.
- **Evidence before writing the rule**: four request variants (no headers, `Accept: image/*`, `Referer`,
  `Range: bytes=0-63` which answers **206**) all returned the same ciphertext, so no plaintext path exists.
  Sandbox decryption of the cached list page gave **17/17** valid `RIFF` WebP, **457 456 B**, **4.7 s**.
  Video is unaffected - `videoSrc` on another host returns a plain `#EXTM3U`.
- **Device probes that decided the implementation**: `java.get(u, h, 20000)` returns a Jsoup
  `HttpConnection$Response` whose `typeof r.byteBody` is **undefined**; `new Packages.java.net.URL(u)
  .openConnection()` works (**200**, `getContentLength()` **20 656**) but building a byte buffer is impossible
  because `Packages.java.lang.reflect.Array.newInstance` throws `TypeError: ... It is not a function, it is
  "object"` in the app Rhino. Only `Packages.okhttp3.OkHttpClient` + `body().bytes()` yields raw bytes
  (**57 ms** for a 20 656 B image). Two smaller traps: splicing a `<js>` block with a script doubled the regex
  escaping and Rhino reported `invalid flag 'c' after regular expression`, and calling `.length()` on a JS
  string threw `TypeError: Cannot call property length in object https://...` after the decryption had already
  succeeded. The claimed in-repo precedent was wrong too - `ocua-vu` caches plain `https://` URLs, not data URIs.
- **Outcome**: one `L()` helper wired into `ruleExplore.coverUrl`, `ruleSearch.coverUrl` and
  `ruleBookInfo.coverUrl` - strip `#fb=`, absolutise `//`, cache the data URI under the path without the query
  for **86 400 s**, `AES/CBC/PKCS5Padding`, pick `image/webp` / `image/jpeg` / `image/png` from the magic, and
  fall back to the original URL when the bytes are not an image so the source heals if the site stops encrypting.
  File **12 881 -> 18 858 B** (+5 977), still **23** keys, `<js>` blocks **6 -> 8**, `bookSourceComment`
  **2 866 -> 4 929** chars, **1 584** non-ASCII bytes that are all Vietnamese diacritics and **0** Han.
  Catalog: **30** sources, `validate` = **0 errors, 0 warnings**, `sources.json` **584 868 -> 584 868 B** with
  **621** Han chars left, **0** of them from this source (the seven old mirrors keep **alicesw.tw 430 /
  alicesw.com 113 / sto9 30 / twkan 28 / lcread 13 / talebed 4 / nmkl 3**).
- **Device re-measure of the shipped file**: DB row **18 699 B**, `customOrder` **105**, **23** keys, all three
  `coverUrl` rules byte-identical to the repo file; `ruleContent` differs only by the `themeAware: false` field
  the app injects. Cold decode 39/50/69 ms per image (min/avg/max); tab `/gv/` 18 calls = **900 ms**,
  **363 456 B** ciphertext, **484 886** data-URI chars (largest **183 643**); tab `/gv/tags/xiaoxianrou/` =
  **1 142 ms**, **325 360 B**, **434 082** chars; warm cache **18 calls in 0.40 s**; whole Explore tab from
  `Kích thước danh sách:17` to `Tổng số sách:17` = **2.50 s**, first card **169 ms**, detail cover on a cache hit
  **15 ms**, **0** exceptions. Decoding the values printed in the device log proves they are real images:
  webp 34 555 chars -> 25 898 B `RIFF`+`VP8 `, jpeg 263 603 -> 197 684 B `ffd8ffe0`, plus 27 815 -> 20 844 B and
  183 643 -> 137 715 B and 372 347 -> 279 243 B in the earlier run.
- **Reusable laws**: (1) a 200 response with an image-looking URL and `binary/octet-stream` plus a foreign magic
  means the CDN encrypts artwork - check the site's own worker for a static key before blaming the selector;
  (2) raw bytes in a rule require okhttp3 on this build, Jsoup exposes no byte API; (3) a `data:` URI in
  `coverUrl` survives analysis and lands in the device log intact, and caching it under the query-less path
  makes signed-URL rotation free; (4) never trust a remembered "precedent" - reopen the file, the `ocua-vu`
  cache holds ordinary URLs.

### Decision: Ship `baiduo` with three verified layers and a two-button login UI instead of faking the Cloudflare challenge

- **Context**: the user asked for a source for `https://m.baiduo.net` and told me to follow the skill and rebuild it
  properly rather than ask which way to go. The site is a server-rendered Han catalogue with no API, no embedded
  JSON and no mirror; the bridge was alive (**338 909-342 950 B** from `GET /getBookSources`, and the same call
  proved `/saveBookSource` is an **upsert keyed by `bookSourceUrl`**, not a full DB rewrite - the device kept **14**
  sources).
- **Measured facts that shaped the source**: home **75 229 B** with **77** `/story-N/` links and **6** `/kind-*/`;
  `/story-134639/` **22 121 B** with `og:type=novel` + `og:novel:author|category|status`; `/story-N/list/` **11 251 B**
  with **28** anchors; `/kind-ls/` reports "page 1 / 50, 19229 books"; `/kind-ls-p2/` **200 / 88 446 B** with a
  different id set; `/hot/` **42 482 B** -> **31** books; `/hot-allvisit/` **167 067 B** -> **100**; search `Harry`
  **16 023 B** -> **6** books while `?page=2` and `?p=2` return the **same** ids; `sitemap.xml` -> **19** children and
  `sitemap_1.xml` **819 002 B** / **5 000** entries. Covers: `/covers/<id>.jpg` measured **9/9** ids -> `200
  image/jpeg`, **4/9** exactly the placeholder length **10 457 B**, real art **6 166-29 624 B** starting `ffd8ff`.
  Chapter pages are locked: `/story-134639-1.html` -> **403 / 5 269 B** with `_cf_chl_opt` `cType: 'managed'`,
  **15** alternative URL shapes -> **404 0 B**, `?amp=1` / `?mp=1` -> 403, Googlebot **5 175 B** and Baiduspider
  **5 239 B** -> still 403, `www` -> 403, `/wp-json` -> 404.
- **Decision 1 - keep all three working layers, state the fourth honestly**: Explore **50** / **31** / **100** books,
  Search **6** books and Toc **119** chapters over 2 pages plus **279** over 3 pages, **85**, **27** all measured on
  the device with **0** exceptions; `ruleContent.content` returns a Vietnamese sentence explaining that the chapter
  is behind the challenge instead of pretending to work.
- **Decision 2 - `@webJs:` stays as the content rule even though it cannot pass the challenge**: the app really runs
  it (measured **1,56 / 2,39 / 2,82 s**, never near the 10 s ceiling, **0** exceptions) and the WebView receives the
  challenge document (`dom=4 945` first pass, `dom=43 891-43 896` later, `blk=true` both times, still blocked after a
  minute). Rejected: `evalWebView` (loads a blank page), `java.get` (throws `HttpStatusException` 403 at 85/76/58 ms),
  `java.ajax` (returns the "Just a mom" string in 59 ms, cookie jar stays empty `jar_m=0` / `jar_zone=0`) and any
  fingerprint or captcha bypass, which `references/11` §D forbids.
- **Decision 3 - `loginUrl` + `loginUi` with two buttons**: `@js:` defines `BD_browser()` / `BD_check()` and calls
  `java.startBrowser` so the user can solve the challenge once in the app's own web view, then re-test. This is the
  §C2 shape for sites that gate only the chapter path.
- **Outcome**: `legado/books/baiduo.json` **7 998 B**, **25** keys, **6** JS blocks, `exploreUrl` **10** entries
  (**8** tabs + **2** group rows), **604** bytes outside ASCII and **0** Han characters. `catalog.py build` ->
  `sources.json` **593 287 B** / **31** elements, `validate` -> **OK: 0 errors, 0 warnings**.
- **Reusable laws**: (1) a `<js>` block with `return` at the outer level kills the whole step with
  `EvaluatorException: invalid return (<Unknown Source>#6)` - write the value as the last expression; (2) on the Info
  layer `baseUrl` is the book URL (**len=34** in this case) while `result` is the HTML (**20 202** chars), so a next
  page must be derived from `baseUrl`; (3) a list-tag selector reused on the detail page picks up the "related
  stories" block (measured id **3177** for book **134639**); (4) a comma-joined selector is legitimate when one site
  ships two markup families for two list kinds; (5) Cloudflare can gate by path, so measure the whole funnel before
  concluding a domain is unreadable.
