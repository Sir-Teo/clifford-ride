# 福临路 between A区 and B区

Four Baidu street panoramas from 2 May 2017 show how the boundaries change from the north bend to the straighter street.

- [Seventh Street corner](https://map.baidu.com/@12617425.01,2611759.26,19z#panoid=09004800121705021623018249B&panotype=street) shows a dark carriage gate beside the glazed wall, three slender evergreens in a red and green bed and an arched upper opening.
- [The bend](https://map.baidu.com/@12617458.62,2611733.71,19z#panoid=09004800121705021725123309B&panotype=street) looks back at those trees. There are flat slab benches on both verges and a [painted table](east-tables.md) near the fork.
- [Ninth Street](https://map.baidu.com/@12617466.3,2611672.97,19z#panoid=09004800121705021725027729B&panotype=street) has a low white balustrade behind a clipped hedge east of 福临路 and higher white screens opposite.
- [Farther south](https://map.baidu.com/@12617467.29,2611460.58,19z#panoid=09004800121705021724346189B&panotype=street) the road runs between tall pale garden walls, with very few breaks outside the side streets. Small square tiles and a continuous narrow hedge are visible.

In both graphics profiles, `fulin-road.js` follows ten blocks on each verge between Eighth and Nineteenth streets. It fills out existing lines of shade trees and steps the wall runs with the local grade. A cutout material gives the four northern east blocks open balusters. Individual rebuilt walls, the exact break between low and high walls, tree dimensions and colours are estimates. The model keeps the wider game pavement through the bend and its present street widths.

Run `node --test tests/fulin-road.test.mjs` to check wall and tree clearance, the rail spans, corner details and compact geometry. Browser comparisons in both modes looked southeast from Seventh Street, northeast by Ninth, south at the raised table and in both directions near Nineteenth. The evening check uses the game's lamp placement. All reference captures here are daylight images.

## Seventh Street bicycle and the gate walk

On 2 May 2017 the [glass blocks and carriage gate](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021623018249B&from=PC) lead into [a clipped bed, green pole and bicycle](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021623018249B&from=PC). The wall anchors the position in the game's local frame. Bicycle type, lean, colour, planting depth and pole height are estimates. The bicycle records a passing detail from that day. Look from `#survey/821/-372/212/-10/75/1.8`.

The [old entrance](east-portals.md) stays open for play. Pedestrians angle inside the grilles on each side of the road and return to the pavement beyond. Three cars continue the parallel row beyond Twentieth Street at 6.2 m intervals. These bays and the six slabs closing the grass notch at 福祥六街 are gameplay estimates. No survey confirms their exact positions. Check the entrance from `#survey/858/115/0/-10/75/1.8` and the shortcut from `#survey/776/-411/32/-29/76/3.2`.

The [gate walk](../tests/fulin-walk.cjs) covers stations 90 to 686 and returns on the other side. Both browsers completed 1,207.46 m with an 11.69 cm maximum step. [All three cars](../tests/fulin-departure.cjs) drove out in both profiles. The [Fifth and Sixth Street loop](../tests/fuxiang-loop.cjs) now takes the direct corner in 1,035.41 m. Its maximum step dropped from 19.81 cm on the old diagonal to 14.27 cm.

## The carriage gate at Seventh Street

The [upper centre of the gate](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800121705021623018249B&from=PC) rises between two white posts. The [lower left](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800121705021623018249B&from=PC) and [lower right](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021623018249B&from=PC) tiles of the same May 2017 panorama show the dark leaves, diamond paving, step and dark box beside the glass blocks. The game uses the existing B区 iron pattern. The 31 cm rise, tile count, apron depth and brass slot on the box are estimates. The apron stays low and decorative beside the pavement, with the original closed gate collision line.

From `#survey/821/-368/220/-8/64/1.8`, Chromium added 120 triangles and compact WebKit added 108. Draw calls held at 1,195 and 480 respectively. Both profiles repeated the 1,207.46 m walk in 4,671 steps with no graphics errors.

## The second bicycle at the painted table

[Look across the road](../index.html#survey/852.65/-347.47/58/-11/66/1.65) or [stand beside the slab bench](../index.html#survey/854.53/-347.16/42/-17/56/1.47). On 2 May 2017 the [near view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021725123309B&from=PC) shows a red step-through, rear carrier and chain cover. From the [next camera to the northwest](https://mapsv0.bdimg.com/?qt=pdata&pos=2_3&z=4&sid=09004800121705021725147629B&from=PC) the same bicycle sits between the bench and the end of the hedge on the east side. The bicycle records that day. Its exact spacing, tyre size and lean are estimates. The game uses the existing bench as a local anchor, with the tyre contacts on the 26 cm paving rise.

The [geometry checks](../tests/fulin-road.test.mjs) cover tyre height and the gap to the bench. The [return walk](../tests/fulin-walk.cjs) covered 1,207.46 m on each profile, with a maximum step of 11.69 cm, lateral drift of 2.02 cm and no WebGL errors. In the view across the road the reused bicycle adds 524 triangles in desktop Chromium and 512 in compact WebKit. Draw calls stayed at 393 and 344 respectively.
