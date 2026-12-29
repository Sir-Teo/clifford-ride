# Street rendering checks

The [compact renderer](../static-range.js) limits individual leaves, grass blades and sprays to 255 m and selected small fittings to 390 m in street views. The distance is measured to the closest point of a group’s bounding box. A narrow lens extends the range. Overview, structural surfaces, the main canopy and shadow passes keep their existing ranges. Empty draws are skipped. Approaching, turning back or zooming in can select the same GPU buffers again.

## First comparison

In Chromium with compact graphics at 1032 × 632, I loaded the same scene with and without the new range selector. The camera lens, seed and simulation steps were held fixed. Each measurement includes a shadow refresh. Counts vary with the visible vehicles and plants.

| View | Draw calls before → after | Triangles before → after |
| --- | ---: | ---: |
| [Lake entrance, north](../index.html#survey/277/872/2/-7/72/2.5) | 1,764 → 1,700 | 5,484,078 → 4,878,314 |
| [School plaza, north](../index.html#survey/307.65/-135/0/2/67/1.68) | 1,050 → 986 | 2,929,475 → 2,513,627 |
| [青怡居](../index.html#survey/-338/-255/116/-3/65/1.9) | 1,238 → 1,176 | 3,802,624 → 3,576,750 |
| [缤纷汇, looking up](../index.html#survey/405/-689/9/41/66/26) | 250 → 155 | 340,976 → 340,976 |

The exported JPEGs matched at the entrance and plaza. Across eight distinct poses, the largest image difference affected 628 of 652,224 pixels. Changes in a small part of a scene can affect a whole JPEG block. This comparison does not measure frame rates on hardware. The [range tests](../tests/static-range.test.mjs) exercise a return visit and a change of lens. The [browser check](../tests/static-range.cjs) compares six WebGL frames including shadows.

## Looking past the first row of buildings

[Wall selection](../wall-view.js) now considers opaque panels out to 190 m perpendicular distance. A short list of up to 14 panels favours the centre of the view. A single real panel still has to conceal the **entire** bounding box. A sliver above or beside it keeps the group visible. Looking around a corner builds a new list. The [tests](../tests/wall-view.test.mjs) include a facade 156 m away, clearance at each edge and a return visit.

These measurements compare the same second-pass scenery with the old and new wall selection. The added scenery accounts for small differences from the previous table.

| Compact street view | Draw calls before → after | Triangles before → after |
| --- | ---: | ---: |
| Lake entrance, north | 1,705 → 1,666 | 4,881,640 → 4,438,983 |
| 青怡居 | 1,176 → 1,175 | 3,578,026 → 3,041,083 |
| School plaza | 991 → 978 | 2,513,687 → 2,450,720 |
| East of the lake, looking north | 1,431 → 1,432 | 3,695,335 → 3,649,595 |

All eight JPEG comparisons matched. A split draw may trade an extra call for a large gap in the index buffer. In a separate Chromium timing check over five camera poses, median panel selection stayed below 0.01 ms and testing 2,649 scene boxes took up to 0.104 ms per pass on the development Mac. With 20 panels the same test reached 0.193 ms. These are isolated CPU timings, not device frame rates.

## East to west across the estate

In compact street views the [range selector](../static-range.js) now limits four ground finishes to 800 m at a normal lens setting. These are kerbs, hedges, paving and lane surfaces. Zoom extends visibility. Elevated views and shadow passes retain their ranges. The [compact builder](../compact-blocks.js) also checks the base of each shared wall against the two ends and midpoint of the terrain profile. A wall is redundant only where its exact reverse spans the full height. This removed 438 repeated quads and brought the compact frontage fixture from 350,981 to 349,229 vertices with the new [villa bays](hupan.md#four-gardens-north-of-the-east-crossing) in place. The budget stays at 350,000.

The comparison used a fixed seed, Chromium at 1032 × 632, a refreshed shadow map and the same scenery in each pair. The near plane follows the game's street and elevated camera rules. Values include the whole frame.

| Looking west from local metres | Draw calls before → after | Triangles before → after |
| --- | ---: | ---: |
| [1321, 190](../index.html#survey/1321/190/270/0/68/1.8) | 1,848 → 1,741 | 5,357,304 → 3,856,254 |
| [1475.7, −35.7](../index.html#survey/1475.7/-35.7/270/0/68/1.8) | 1,904 → 1,796 | 5,999,833 → 4,306,958 |
| [1346, −455.6](../index.html#survey/1346/-455.6/270/0/68/1.8) | 1,818 → 1,723 | 5,708,015 → 4,126,805 |
| [1488.7, 461.8](../index.html#survey/1488.7/461.8/270/0/68/1.8) | 1,759 → 1,645 | 5,078,620 → 3,528,837 |

Seventeen of 18 PNG comparisons matched exactly, including all four above. The [western hill](../index.html#survey/-1131.6/814.2/64/-6/67/1.85) differed at two pixels out of 652,224. The lake entrance fell from 4,442,587 to 3,488,458 triangles. The school plaza fell from 2,450,925 to 2,259,953. Distant streets seen across the estate still cost several million triangles. These counters do not predict frames per second on a phone.
