# Layout benchmark results

Measured 2026-12-07 with `test/bench/run.mjs` on Mermaid 12.4.1, Node 22,
headless Chrome on macOS (arm64). Median of three render runs per diagram after one
warm-up; times are milliseconds. `W×H` is the outer SVG viewBox.

| diagram | v11 dagre | v12.4 dagre | v12.4 ELK |
|---|---|---|---|
| `small` (5) | 13 ms · 630×164 | 15 ms · 774×152 | 20 ms · 744×142 |
| `medium20` | 46 ms · 825×758 | 51 ms · 930×710 | 51 ms · 830×740 |
| `wide40` | 42 ms · 247×1946 | 43 ms · 370×1826 | 53 ms · 360×1636 |
| `large60` | 130 ms · 2136×2144 | 133 ms · 2035×2012 | 131 ms · 2028×2502 |
| `simforge` (20, real) | 53 ms · 2392×1440 | 53 ms · 1956×1624 | 55 ms · **1249×1833** |
| `sequence` (10 msgs) | 8 ms · 1050×603 | 9 ms · 1050×653 | 7 ms · 1050×653 |
| `er` (6) | 16 ms · 871×459 | 17 ms · 871×459 | 27 ms · **549×459** |
| `huge150` | 373 ms · 6075×6104 | 360 ms · 5748×5732 | 316 ms · **2686×6522** |
| `dense40` (~150 edges) | 155 ms · 4399×3926 | 152 ms · 5059×3686 | 169 ms · **1038×4936** |

Runtime load, measured once per configuration:

| runtime | bytes | `import` | `initialize` |
|---|---|---|---|
| Mermaid 11.17 (baseline) | 3.53 MB | 65 ms | 2 ms |
| Mermaid 12.4.1 + ELK 0.12 | 5.71 MB | 90–94 ms | 2 ms |

## What the numbers say

**ELK is not slow where it matters.** Against Mermaid 12.4 dagre the per-diagram
difference is 0–17 ms on ordinary diagrams, and on `huge150` ELK is *faster*
(316 vs 360 ms). The reputation for slowness comes from much larger graphs than
these.

**The compactness gain is the headline.** Wide diagrams are exactly where reading
breaks down in a chat column, and there ELK cuts width sharply:

- `simforge` 1956 → 1249 px (−36%)
- `er` 871 → 549 px (−37%)
- `dense40` 5059 → 1038 px (−79%)
- `huge150` 5748 → 2686 px (−53%; ELK 0.12 lays this one out far narrower than 12.2 did)

`large60` is the exception (2035 → 2028 px, but taller): the compact engine has
little to gain once a graph is already a narrow column. Height grows elsewhere too
(`simforge` 1624 → 1833), but a narrower, taller diagram scrolls with the page
where a wide one forces horizontal panning.

**The upgrade costs one load-time hit.** +2.18 MB of module bytes and about +25 ms
of import over Mermaid 11. Because rendering is on-demand-or-visible, that is paid
when the first diagram is actually on screen, not at page load.

**Layout-independent diagram types are unaffected.** `sequence` is identical in
both engines; only flowcharts, ER and similar graph diagrams move.

## Upgrade notes

- Mermaid 12.4.1 bundles elkjs 0.12.2, whose license is
  `EPL-2.0 OR GPL-3.0-or-later`; this package distributes it under EPL-2.0 and ships
  the EPL text in `vendor/elkjs.LICENSE`.
- The 12.3/12.4 line also carries ELK edge-crossing, arrowhead and label fixes, and
  12.4.1 fixes hangs on self-nested containers.

## Recommendation

- Upgrade to a pinned Mermaid 12.2.0 and make **ELK the default layout**; keep
  dagre selectable as "standard" for readers who prefer it or hit a pathological
  input.
- Keep the plugin's own theme tokens; the benchmark used Mermaid's default theme,
  and the fork's Neovim/Redux palettes are a separate visual decision.
- The EPL-2.0 obligation for bundled ELK becomes live: ship
  `vendor/elkjs.LICENSE`, a third-party notice with the version and source, and
  keep the package's own license as MIT.
- Re-check the default when the runtime or the corpus changes; this file is meant
  to be updated, not archived.
