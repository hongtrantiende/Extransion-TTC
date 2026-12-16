"use strict";

/* Trang xem kho nguồn Legado: dữ liệu lấy trực tiếp từ raw.githubusercontent.com
   theo branch đang chọn, nên đẩy nguồn lên repo là web tự đổi theo, không cần build. */

const DEFAULTS = { owner: "hongtrantiende", repo: "novela-sources", branch: "main" };
const PATHS = { book: "sources.json", rss: "legado/rss/sources.json" };
const TYPE_LABEL = { 0: "Văn bản", 1: "Âm thanh", 2: "Ảnh", 3: "File", 4: "Video" };
const AUTO_MS = 120000;
const STORE_KEY = "legado-web-viewer";
const SORT_KEYS = ["name", "tabs", "size", "type", "group"];

const BOOK_FIELDS = [
  ["ruleSearch", "Tìm kiếm (ruleSearch)"],
  ["searchUrl", "URL tìm kiếm"],
  ["ruleToc", "Mục lục (ruleToc)"],
  ["ruleContent", "Nội dung (ruleContent)"],
  ["ruleBookInfo", "Thông tin sách (ruleBookInfo)"],
  ["exploreUrl", "Tab Khám phá (exploreUrl)"],
  ["ruleExplore", "Quy tắc Khám phá (ruleExplore)"],
  ["bookUrlPattern", "bookUrlPattern"],
  ["header", "header"],
  ["jsLib", "jsLib"],
  ["loginUrl", "loginUrl"],
  ["loginUi", "loginUi"],
  ["variableComment", "variableComment"],
];

const RSS_FIELDS = [
  ["sortUrl", "Tab (sortUrl)"],
  ["searchUrl", "URL tìm kiếm"],
  ["ruleArticles", "ruleArticles"],
  ["ruleTitle", "ruleTitle"],
  ["ruleLink", "ruleLink"],
  ["ruleImage", "ruleImage"],
  ["rulePubDate", "rulePubDate"],
  ["ruleDescription", "ruleDescription"],
  ["ruleContent", "ruleContent"],
  ["ruleNextPage", "ruleNextPage"],
  ["preloadJs", "preloadJs"],
  ["header", "header"],
  ["variableComment", "variableComment"],
];

const state = {
  owner: DEFAULTS.owner,
  repo: DEFAULTS.repo,
  branch: DEFAULTS.branch,
  items: [],
  selected: new Set(),
  changed: new Set(),
  fingerprints: Object.create(null),
  query: "",
  kind: "all",
  sort: "name",
  tags: new Set(),
  head: null,
  lastLoad: null,
  error: "",
  timer: null,
};

const $ = (id) => document.getElementById(id);

function el(tag, attrs, children) {
  const node = document.createElement(tag);
  if (attrs) {
    for (const key of Object.keys(attrs)) {
      const value = attrs[key];
      if (value === null || value === undefined || value === false) continue;
      if (key === "text") node.textContent = String(value);
      else if (key === "class") node.className = value;
      else if (key === "dataset") {
        const data = Object.assign({}, value);
        if (data.text !== undefined) {
          node.textContent = String(data.text);
          delete data.text;
        }
        Object.assign(node.dataset, data);
      } else node.setAttribute(key, value === true ? "" : String(value));
    }
  }
  for (const child of [].concat(children || [])) {
    if (child === null || child === undefined) continue;
    node.appendChild(typeof child === "object" ? child : document.createTextNode(String(child)));
  }
  return node;
}

function count(haystack, needle) {
  let total = 0;
  let at = haystack.indexOf(needle);
  while (at >= 0) {
    total += 1;
    at = haystack.indexOf(needle, at + needle.length);
  }
  return total;
}

/* Hash bỏ túi để nhận diện nguồn đổi nội dung, đủ cho bước so sánh hai lần tải. */
function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function hostOf(url) {
  const match = String(url || "").match(/^[a-z][a-z0-9+.-]*:\/\/([^/?#]+)/i);
  return match ? match[1] : String(url || "");
}

function plain(value) {
  return typeof value === "string" ? value : value === null || value === undefined ? "" : JSON.stringify(value);
}

function splitTags(group) {
  return String(group || "")
    .split(/[;,\n|]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function readStored() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
  } catch (err) {
    return {};
  }
}

function writeStored(patch) {
  const merged = Object.assign(readStored(), patch);
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(merged));
  } catch (err) {
    /* trình duyệt chặn localStorage thì chỉ mất tính nhớ tuỳ chọn */
  }
}

/* Khi chạy trên GitHub Pages, suy owner/repo ngay từ URL để không dính repo cũ sau khi đổi tên. */
function resolveTarget() {
  const stored = readStored();
  const params = new URLSearchParams(location.search);
  const repoParam = params.get("repo") || "";
  if (repoParam.includes("/")) {
    const [owner, repo] = repoParam.split("/", 2);
    state.owner = owner.trim();
    state.repo = repo.trim();
  } else if (stored.owner && stored.repo) {
    state.owner = stored.owner;
    state.repo = stored.repo;
  } else if (location.hostname.endsWith(".github.io")) {
    const first = location.pathname.split("/").filter(Boolean)[0];
    if (first) state.repo = first;
    state.owner = location.hostname.split(".")[0];
  }
  state.branch = (params.get("branch") || stored.branch || DEFAULTS.branch).trim();
  state.query = (params.get("q") || "").trim();
  state.kind = ["all", "book", "rss"].includes(params.get("kind")) ? params.get("kind") : "all";
  state.sort = SORT_KEYS.includes(params.get("sort")) ? params.get("sort") : "name";
}

function rawUrl(path) {
  return `https://raw.githubusercontent.com/${state.owner}/${state.repo}/${encodeURIComponent(state.branch)}/${path}`;
}

async function fetchJson(path) {
  const res = await fetch(rawUrl(path), { cache: "no-store" });
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return res.json();
}

async function fetchHead() {
  const res = await fetch(
    `https://api.github.com/repos/${state.owner}/${state.repo}/commits?sha=${encodeURIComponent(state.branch)}&per_page=1`,
    { headers: { Accept: "application/vnd.github+json" }, cache: "no-store" }
  );
  if (!res.ok) return null;
  const list = await res.json();
  if (!Array.isArray(list) || !list.length) return null;
  return { sha: list[0].sha.slice(0, 7), date: list[0].commit.committer.date };
}

function ruleStats(raw, fields) {
  let jsBlocks = 0;
  let chars = 0;
  for (const [key] of fields) {
    const text = plain(raw[key]);
    chars += text.length;
    jsBlocks += count(text, "@js:") + count(text, "<js>");
  }
  return { jsBlocks, chars };
}

/* Số tab theo định nghĩa đã chốt ở legado/skill/experience.md §31: exploreUrl la @js: thi tra -1 (tab dong),
   mang JSON thi dem phan tu, chuoi tinh thi lay max(so dong tach theo xuong dong va "&&", so "::").
   Doi chieu: 31 nguon sach ra dung 1314 tab tinh, khop README. */
function tabStats(text) {
  const value = plain(text);
  if (!value.trim()) return { tabs: 0, pages: 0 };
  const pages = count(value, "{{page}}");
  const head = value.trimStart();
  if (head.startsWith("@js:") || head.startsWith("<js>")) return { tabs: -1, pages };
  let tabs = 0;
  if (head.startsWith("[")) {
    try {
      const parsed = JSON.parse(head);
      if (Array.isArray(parsed)) tabs = parsed.length;
    } catch (err) {
      tabs = 0;
    }
  }
  if (!tabs) {
    const lines = value.split("\n").filter((line) => line.trim()).length;
    const amps = value.split("&&").filter((part) => part.trim()).length;
    tabs = Math.max(lines, amps, count(value, "::"));
  }
  return { tabs, pages };
}

function normalize(kind, raw) {
  const isBook = kind === "book";
  const name = plain(isBook ? raw.bookSourceName : raw.sourceName) || "(không tên)";
  const url = plain(isBook ? raw.bookSourceUrl : raw.sourceUrl);
  const fields = isBook ? BOOK_FIELDS : RSS_FIELDS;
  const tabs = tabStats(isBook ? raw.exploreUrl : raw.sortUrl);
  const stats = ruleStats(raw, fields);
  const comment = plain(isBook ? raw.bookSourceComment : raw.sourceComment);
  let text = "";
  try {
    text = JSON.stringify(raw);
  } catch (err) {
    text = comment;
  }
  return {
    kind,
    id: `${kind}:${name}:${url}`,
    slug: hostOf(url).replace(/^www\./, "").replace(/[^a-z0-9.-]+/gi, "-").toLowerCase(),
    raw,
    name,
    url,
    host: hostOf(url),
    tags: splitTags(isBook ? raw.bookSourceGroup : raw.sourceGroup),
    type: isBook ? Number(raw.bookSourceType || 0) : null,
    enabled: raw.enabled !== false,
    explore: isBook ? raw.enabledExplore !== false : Boolean(plain(raw.sortUrl).trim()),
    comment,
    tabs: tabs.tabs,
    pageMarks: tabs.pages,
    jsBlocks: stats.jsBlocks,
    ruleChars: stats.chars,
    bytes: text.length,
    respondTime: Number(raw.respondTime || 0),
    weight: raw.weight === undefined ? null : Number(raw.weight),
    order: Number(raw.customOrder || 0),
    updated: Number(raw.lastUpdateTime || 0),
    fields,
    fingerprint: hash(text),
  };
}

function setLoading(on) {
  $("syncDot").dataset.state = on ? "busy" : state.error ? "bad" : "ok";
  $("reloadBtn").disabled = on;
}

function syncLine() {
  const dot = $("syncDot");
  if (state.error) {
    dot.dataset.state = "bad";
    $("syncText").textContent = "lỗi khi tải dữ liệu";
    return;
  }
  if (!state.lastLoad) {
    dot.dataset.state = "idle";
    $("syncText").textContent = "chưa tải";
    return;
  }
  const when = state.lastLoad.toLocaleTimeString("vi-VN", { hour12: false });
  const head = state.head ? ` · ${state.head.sha}` : "";
  $("syncText").textContent = `đồng bộ ${when} · ${state.items.length} nguồn · ${state.branch}${head}`;
}

function targetLine() {
  $("repoPath").textContent = `${PATHS.book} và ${PATHS.rss}`;
}

function showError(message) {
  const banner = $("banner");
  if (!message) {
    banner.hidden = true;
    banner.textContent = "";
    return;
  }
  banner.hidden = false;
  banner.textContent = message;
}

function visible() {
  const words = state.query.toLowerCase().split(/\s+/).filter(Boolean);
  const list = state.items.filter((item) => {
    if (state.kind !== "all" && item.kind !== state.kind) return false;
    if (state.tags.size) {
      const hit = item.tags.some((tag) => state.tags.has(tag));
      if (!hit) return false;
    }
    if (!words.length) return true;
    const hay = [item.name, item.host, item.url, item.tags.join(" "), item.comment, item.slug]
      .join(" ")
      .toLowerCase();
    return words.every((word) => hay.includes(word));
  });
  const by = {
    name: (a, b) => a.name.localeCompare(b.name, "vi"),
    tabs: (a, b) => b.tabs - a.tabs || a.name.localeCompare(b.name, "vi"),
    size: (a, b) => b.bytes - a.bytes,
    type: (a, b) => (a.type === null ? 99 : a.type) - (b.type === null ? 99 : b.type) || a.name.localeCompare(b.name, "vi"),
    group: (a, b) => a.tags.join(",").localeCompare(b.tags.join(","), "vi") || a.order - b.order,
  }[state.sort];
  return list.sort(by || ((a, b) => a.name.localeCompare(b.name, "vi")));
}

function renderStats() {
  const box = $("stats");
  box.textContent = "";
  const books = state.items.filter((item) => item.kind === "book");
  const rss = state.items.filter((item) => item.kind === "rss");
  const sum = (key) => state.items.reduce((acc, item) => acc + (item[key] > 0 ? item[key] : 0), 0);
  const cells = [
    [state.items.length, "nguồn"],
    [`${books.length} / ${rss.length}`, "sách / RSS"],
    [sum("tabs"), "tab Khám phá"],
    [sum("pageMarks"), "chỗ {{page}}"],
    [sum("jsBlocks"), "khối @js"],
    [`${(sum("bytes") / 1024).toFixed(0)} kB`, "dung lượng"],
  ];
  for (const [value, label] of cells) {
    box.appendChild(el("div", { class: "stat" }, [el("b", { text: value }), el("span", { text: label })]));
  }
}

function renderFilters() {
  const box = $("filters");
  box.textContent = "";
  const counts = new Map();
  for (const item of state.items) {
    for (const tag of item.tags) counts.set(tag, (counts.get(tag) || 0) + 1);
  }
  const entries = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "vi"));
  for (const [tag, n] of entries) {
    const on = state.tags.has(tag);
    box.appendChild(
      el("button", { class: "chip", type: "button", "aria-pressed": on ? "true" : "false", dataset: { tag } }, [
        tag,
        el("small", { text: ` ${n}` }),
      ])
    );
  }
}

function renderImportLinks() {
  const box = $("importLinks");
  box.textContent = "";
  const targets = [
    ["Cả kho nguồn sách", rawUrl(PATHS.book)],
    ["Nguồn RSS", rawUrl(PATHS.rss)],
  ];
  for (const [label, href] of targets) {
    box.appendChild(
      el("div", { class: "linkrow" }, [
        el("span", { text: label }),
        el("a", { href, target: "_blank", rel: "noopener", text: "mở" }),
        el("button", { class: "btn small", type: "button", dataset: { copylink: href }, text: "copy" }),
        el("code", { text: href }),
      ])
    );
  }
}

function initial(name) {
  const match = String(name || "").trim().match(/[\p{L}\p{N}]/u);
  return match ? match[0] : "#";
}

function renderCards() {
  const grid = $("grid");
  grid.textContent = "";
  const list = visible();
  $("empty").hidden = list.length > 0;
  for (const item of list) {
    const badges = [el("span", { class: item.kind === "rss" ? "badge kind rss" : "badge kind", text: item.kind === "rss" ? "Nguồn RSS" : "Nguồn sách" })];
    if (item.type !== null) badges.push(el("span", { class: "badge", text: TYPE_LABEL[item.type] || String(item.type) }));
    if (state.changed.has(item.id)) badges.push(el("span", { class: "badge changed", text: "vừa đổi" }));
    for (const tag of item.tags) badges.push(el("span", { class: "badge", text: tag }));

    const top = el("div", { class: "card-top" }, [
      el("span", { class: "avatar", "aria-hidden": "true", text: initial(item.name) }),
      el("div", { class: "card-id" }, [
        el("h3", { text: item.name }),
        el("a", { class: "host", href: item.url, target: "_blank", rel: "noopener noreferrer", text: item.host || item.url }),
      ]),
      el("input", { class: "pick", type: "checkbox", checked: state.selected.has(item.id), dataset: { pick: item.id }, "aria-label": "Chọn " + item.name }),
    ]);

    const metric = (label, value, strong) =>
      el("div", {}, [el("dt", { text: label }), el("dd", strong ? {} : { text: String(value) }, strong ? [el("b", { text: String(value) })] : null)]);
    const metrics = el("dl", { class: "metrics" }, [
      metric("Tab", item.tabs < 0 ? "động" : item.tabs, true),
      metric("{{page}}", item.pageMarks),
      metric("@js", item.jsBlocks),
      metric("Dung lượng", `${(item.bytes / 1024).toFixed(1)} kB`),
    ]);

    const comment = item.comment
      ? el("p", { class: "comment", text: item.comment.length > 150 ? item.comment.slice(0, 150) + "..." : item.comment })
      : null;
    const foot = el("div", { class: "card-foot" }, [
      el("button", { class: "btn primary", type: "button", dataset: { open: item.id }, text: "Chi tiết" }),
      el("button", { class: "btn", type: "button", dataset: { copy: item.id }, text: "Copy JSON" }),
      el("button", { class: "btn ghost", type: "button", dataset: { save: item.id }, text: "Tải" }),
    ]);
    grid.appendChild(
      el("article", { class: "card" + (state.changed.has(item.id) ? " changed" : ""), dataset: { id: item.id } }, [
        top,
        el("div", { class: "card-tags" }, badges),
        metrics,
        comment,
        foot,
      ])
    );
  }
  updateToolbar();
}

function updateToolbar() {
  const bar = $("toolbar");
  bar.hidden = state.selected.size === 0;
  $("selInfo").textContent = `${state.selected.size} nguồn đang chọn`;
}

function selectedItem() {
  return state.items.find((item) => item.id === drawerId) || null;
}

let drawerId = "";

function fieldBlock(item, key, label) {
  const value = plain(item.raw[key]);
  if (!value.trim()) return null;
  return el("div", { class: "field" }, [
    el("h4", {}, [`${label} · ${value.length}`, el("button", { class: "btn", type: "button", dataset: { copytext: key }, text: "copy" })]),
    el("pre", { dataset: { block: key }, text: value }),
  ]);
}

function openDrawer(item) {
  if (!item) return;
  drawerId = item.id;
  const body = $("dBody");
  body.textContent = "";
  $("dKind").textContent = item.kind === "rss" ? "Nguồn RSS" : "Nguồn sách";
  $("dName").textContent = item.name;
  $("dSub").textContent = `${item.kind === "rss" ? "RSS" : "Sách"} · ${item.host} · ${(item.bytes / 1024).toFixed(1)} kB`;

  const facts = [
    ["URL nguồn", item.url],
    ["Nhóm", item.tags.join(" · ") || "(không)"],
    ["Loại", item.type === null ? "RSS" : TYPE_LABEL[item.type]],
    ["Bật", item.enabled ? "có" : "không"],
    ["Khám phá", item.explore ? "có" : "không"],
    ["Tab", item.tabs < 0 ? "sinh bằng JS" : item.tabs],
    ["Khối @js", item.jsBlocks],
    ["Rule", `${(item.ruleChars / 1024).toFixed(1)} kB`],
    ["Trọng số", item.weight === null ? "-" : item.weight],
    ["Cập nhật", item.updated ? new Date(item.updated).toLocaleString("vi-VN") : "-"],
  ];
  const dl = el("dl", { class: "kv" });
  for (const [key, value] of facts) {
    dl.appendChild(el("dt", { text: key }));
    dl.appendChild(el("dd", { text: String(value) }));
  }
  body.appendChild(el("div", { class: "field" }, [el("h4", { text: "Thông tin" }), dl]));

  if (item.comment) {
    body.appendChild(
      el("div", { class: "field" }, [el("h4", { text: "Ghi chú của nguồn" }), el("pre", { text: item.comment })])
    );
  }
  for (const [key, label] of item.fields) {
    const block = fieldBlock(item, key, label);
    if (block) body.appendChild(block);
  }
  body.appendChild(
    el("div", { class: "field" }, [
      el("h4", {}, [`JSON đầy đủ · ${item.bytes}`, el("button", { class: "btn", type: "button", dataset: { copyfull: "1" }, text: "copy" })]),
      el("pre", { text: JSON.stringify(item.raw, null, 2) }),
    ])
  );
  $("drawer").hidden = false;
}

function closeDrawer() {
  drawerId = "";
  $("drawer").hidden = true;
}

async function copyText(text, note) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (err) {
    const area = el("textarea", { style: "position:fixed;left:-9999px" });
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
  toast(note || "Đã copy");
}

function download(name, text) {
  const blob = new Blob([text], { type: "application/json" });
  const link = el("a", { href: URL.createObjectURL(blob), download: name });
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 4000);
}

let toastTimer = null;
function toast(message) {
  document.querySelector(".toast")?.remove();
  const node = el("div", { class: "toast", text: message });
  document.body.appendChild(node);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.remove(), 2200);
}

function applyData(books, feeds) {
  const next = books.map((raw) => normalize("book", raw)).concat(feeds.map((raw) => normalize("rss", raw)));
  const prev = state.fingerprints;
  state.changed = new Set();
  const fingerprints = Object.create(null);
  for (const item of next) {
    fingerprints[item.id] = item.fingerprint;
    if (prev[item.id] && prev[item.id] !== item.fingerprint) state.changed.add(item.id);
  }
  for (const id of Object.keys(prev)) if (!(id in fingerprints)) state.changed.add(id);
  state.fingerprints = fingerprints;
  state.items = next;
  state.lastLoad = new Date();
}

async function load(reason) {
  setLoading(true);
  const errors = [];
  try {
    const results = await Promise.all([
      fetchJson(PATHS.book).catch((err) => {
        errors.push(String(err.message || err));
        return [];
      }),
      fetchJson(PATHS.rss).catch((err) => {
        errors.push(String(err.message || err));
        return [];
      }),
    ]);
    const books = Array.isArray(results[0]) ? results[0] : [];
    const feeds = Array.isArray(results[1]) ? results[1] : [];
    if (!books.length && !feeds.length) {
      state.error = "error";
      showError(`Không đọc được nguồn nào từ nhánh "${state.branch}".\n${errors.join("\n") || "dữ liệu trả về không phải mảng"}\nKiểm tra tên nhánh hoặc đường dẫn repo.`);
      syncLine();
      return;
    }
    state.error = "";
    showError(errors.length ? "Chỉ đọc được một phần dữ liệu:\n" + errors.join("\n") : "");
    applyData(books, feeds);
    renderStats();
    renderFilters();
    renderCards();
    renderImportLinks();
    const changed = state.changed.size;
    if (reason === "auto" && changed) toast(`${changed} nguồn vừa thay đổi`);
    if (reason === "branch") toast(`Đang xem nhánh ${state.branch}`);
  } catch (err) {
    state.error = String(err.message || err);
    showError("Lỗi tải dữ liệu: " + state.error);
  } finally {
    fetchHead()
      .then((head) => {
        state.head = head;
        syncLine();
      })
      .catch(() => {});
    setLoading(false);
    syncLine();
  }
}

function restartTimer() {
  clearInterval(state.timer);
  state.timer = null;
  if (!$("autoToggle").checked) return;
  state.timer = setInterval(() => {
    if (!document.hidden) load("auto");
  }, AUTO_MS);
}

function bindEvents() {
  $("reloadBtn").addEventListener("click", () => load("manual"));
  $("autoToggle").addEventListener("change", () => {
    writeStored({ auto: $("autoToggle").checked });
    restartTimer();
  });
  $("search").addEventListener("input", (event) => {
    state.query = event.target.value.trim();
    renderCards();
  });
  $("kind").addEventListener("change", (event) => {
    state.kind = event.target.value;
    renderCards();
  });
  $("sort").addEventListener("change", (event) => {
    state.sort = event.target.value;
    renderCards();
  });
  $("branch").addEventListener("change", (event) => {
    const value = event.target.value.trim() || DEFAULTS.branch;
    state.branch = value;
    writeStored({ branch: value });
    targetLine();
    load("branch");
  });
  $("filters").addEventListener("click", (event) => {
    const chip = event.target.closest(".chip");
    if (!chip) return;
    const tag = chip.dataset.tag;
    if (state.tags.has(tag)) state.tags.delete(tag);
    else state.tags.add(tag);
    renderFilters();
    renderCards();
  });
  $("grid").addEventListener("click", (event) => {
    const open = event.target.closest("[data-open]");
    if (open) {
      openDrawer(state.items.find((item) => item.id === open.dataset.open));
      return;
    }
    const copy = event.target.closest("[data-copy]");
    if (copy) {
      const item = state.items.find((entry) => entry.id === copy.dataset.copy);
      if (item) copyText(JSON.stringify(item.raw, null, 2), "Đã copy JSON nguồn");
      return;
    }
    const save = event.target.closest("[data-save]");
    if (save) {
      const item = state.items.find((entry) => entry.id === save.dataset.save);
      if (item) download(`${item.slug}.json`, JSON.stringify(item.raw, null, 2));
    }
  });
  $("grid").addEventListener("change", (event) => {
    const pick = event.target.closest("[data-pick]");
    if (!pick) return;
    if (pick.checked) state.selected.add(pick.dataset.pick);
    else state.selected.delete(pick.dataset.pick);
    updateToolbar();
  });
  $("toolbar").addEventListener("click", (event) => {
    const action = event.target.dataset.sel;
    if (!action) return;
    const chosen = state.items.filter((item) => state.selected.has(item.id)).map((item) => item.raw);
    const text = JSON.stringify(chosen, null, 2);
    if (action === "copy") copyText(text, `Đã copy ${chosen.length} nguồn`);
    if (action === "download") download(`legado-${state.branch}-${chosen.length}-nguon.json`, text);
    if (action === "clear") {
      state.selected.clear();
      renderCards();
    }
  });
  $("dBody").addEventListener("click", (event) => {
    const copyTextBtn = event.target.closest("[data-copytext]");
    if (copyTextBtn) {
      const item = selectedItem();
      if (item) copyText(plain(item.raw[copyTextBtn.dataset.copytext]), "Đã copy khối rule");
      return;
    }
    if (event.target.closest("[data-copyfull]")) {
      const item = selectedItem();
      if (item) copyText(JSON.stringify(item.raw, null, 2), "Đã copy JSON nguồn");
    }
  });
  $("importLinks").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-copylink]");
    if (btn) copyText(btn.dataset.copylink, "Đã copy link nguồn");
  });
  $("dClose").addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeDrawer();
    if (event.key === "/" && document.activeElement !== $("search")) {
      event.preventDefault();
      $("search").focus();
    }
  });
}

function boot() {
  resolveTarget();
  const stored = readStored();
  $("branch").value = state.branch;
  $("search").value = state.query;
  $("kind").value = state.kind;
  $("sort").value = state.sort;
  $("repoLink").href = `https://github.com/${state.owner}/${state.repo}`;
  $("repoLink").title = `${state.owner}/${state.repo}`;
  $("repoFoot").href = `https://github.com/${state.owner}/${state.repo}`;
  targetLine();
  $("autoToggle").checked = stored.auto !== false;
  bindEvents();
  load("boot");
  restartTimer();
}

boot();
