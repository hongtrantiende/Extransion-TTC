# `vbook/icons/` — icon cho catalog

Một file `<ext-id>.png` mỗi extension, kích thước vuông nhỏ (icon trong zip gốc thường ~1,5 KB;
đo từ `truyenfull`: `icon.png` 1 532 B). Catalog gốc `plugin.json` tham chiếu bằng raw URL:

```text
https://raw.githubusercontent.com/hongtrantiende/Extransion-TTC/main/vbook/icons/<ext-id>.png
```

`studio.js pack` **không** tự copy icon vào đây — thêm thủ công khi tạo extension mới, nếu không
`python3 scripts/catalog.py validate` sẽ báo `icon referenced but missing on disk`.

Ngày 05-12-2026: 0 icon (194 icon cũ, 5 459 585 B, đã xoá ở commit `622936d`).
