# 天湖居 · Flagstones between 2座 and 3座

[Look along the path from the north](../index.html#survey/1263.02/321.52/107/-23/67/1.88). The [entry view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021658407999B&from=PC) shows a narrow transverse strip between dark curving edges. The [next view south](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021658427829B&from=PC) places the curve behind the ochre stone bed. The transverse strips previously filled a whole course of paving, about 40 cm. The new widths of 9–12 cm and repetition at eight positions are estimates from the relative widths of the edging and paving.

The [path mesh](../horizon-fern.js) now samples each corner once and shares it with the next course and the edge. Terrain samples at construction fell from 2,862 to 738. The eight narrow bands cost 16 additional triangles and no extra materials or draw calls. The module grew 45 bytes minified and gzipped. The [geometry check](../tests/horizon-fern-joints.test.mjs) compares the ends of the strips against the walking surface.

The [90.46 m return walk](../tests/horizon-fern-walk.cjs) runs between both entrances, including side trips to the two beds and the foot of the step. Chromium and mobile WebKit kept the maximum height change under 2.6 cm.
