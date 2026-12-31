# 倚湖湾幼儿园 · Covered running track

[Look down the five lanes](../index.html#sprintlanes) beside the yellow classroom windows. The [open-day source notes](kindergarten-events.md) distinguish this campus from the other Clifford kindergartens. The pictures were published in March 2025. They do not establish when the event took place.

* The [market view from above](https://q7.itc.cn/images01/20250328/a6e4be9ee0be4fac9e49abb6e1c6f490.png) shows the five numbers, round white columns on square green bases, and continuous white rails along both ends of the diagonal steelwork.
* The [ground-level group picture](https://q9.itc.cn/images01/20250328/67eb7cf27035435e80be9d189b452724.png) shows where the cross beams meet the wooded side. The [sports view](https://q0.itc.cn/images01/20250328/74606fe313cb4ba6b3ac69282e4c9533.png) confirms the climbing ropes, risers and white lane markings. The stalls and event banners have been left out.

The canopy remains a simplified open framework. The nine frames, column diameter of 226 mm, 480 mm square bases and truss dimensions are estimates. Moving the two outer rails into the planes of the columns closes offsets of 190 and 220 mm. All 128 side diagonals now meet both rails. The walking surface and collision centres are unchanged.

The turf and lane markings now face upward. The slab beneath previously occupied the same plane as the turf. A single grid with shared vertices separates them by 11 mm and blends the green shading. The grid saves 368 triangles. Swapping the shapes of the columns and bases saves another 288. The standalone minified module adds 36 bytes gzipped and reuses existing materials.

[Geometry checks](../tests/lakeside-roof.test.mjs) cover the joints, support heights, turf area and winding. The [return walk](../tests/lakeside-track.cjs) runs from the gate to the far end of the track and back in desktop Chromium and touch WebKit.
