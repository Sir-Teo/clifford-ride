# 千色园 · Seats behind the lattice

[Look along the two seats](../index.html#survey/108.32/-164.7/111/-12/72/1.6) or [walk between them](../index.html#bike/115.25/-165.9/3.14159).

The [north approach](https://map.baidu.com/@12616640.69,2611538.57,19z#panoid=09004800011705030938172369B&panotype=street&heading=167&pitch=-7&l=19&tn=B_NORMAL_MAP) and [south approach](https://map.baidu.com/@12616640.7,2611521.83,19z#panoid=09004800011705030938138829B&panotype=street&heading=350&pitch=-8&l=19&tn=B_NORMAL_MAP) place the opening at the zebra on 绿怡东路. The [view through the screens](https://map.baidu.com/@12616640.69,2611531.09,19z#panoid=09004800011705030938157569B&panotype=street&heading=90&pitch=-6&l=19&tn=B_NORMAL_MAP) on 3 May 2017 shows a slim pale rim over a darker curved face. See the [near tree](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=4&sid=09004800011705030938157569B&from=PC) and [farther planting](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800011705030938157569B&from=PC) across the panorama seam.

The [model](../qianse-edge.js) estimates an 83 mm stone lip with a shaded underside. The planting rises about 11 cm above the near seat and 24 cm above the farther seat. Shadow and foliage obscure the planting depths and finishes. The seat tops retain their original elevation and 1.945 m outer radius. Both collision rings and the passage between them are unchanged.

The [geometry checks](../tests/qianse-edge.test.mjs) cover the rim, planting overlap and central walk. Open-backed stone bands and fewer segments around the planting reduce the two seats from 704 to 640 triangles. The linked view retained 643 draw calls in desktop Chromium and 309 in mobile WebKit. The [gate walk](../tests/luyi-lattice-walk.cjs) covered 53.61 m in both browsers with a maximum step of 12.13 cm.

## Walking map

The loop now forks 44 cm farther west. The south return narrows to 94 cm where it passes between the east seat and a tree. The 1.2 m gate path and 1.6 m central link keep their widths. These are playable widths inferred from the model. The [browser check](../tests/qianse-paths.cjs) allows 46 cm beyond each mapped edge for landing clearance.
