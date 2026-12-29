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
