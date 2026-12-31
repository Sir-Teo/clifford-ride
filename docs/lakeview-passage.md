# 湖景居 · the garden walk from 环湖西路

[Face the entrance](../index.html#survey/236/697/270/-3/72/2.1), [look under the pergola](../index.html#survey/229/697.18/270/-4/65/2) or [look back from the villa walls](../index.html#survey/211/697.4/90/-4/62/2.5).

## Identifying the path

In the [2 May 2017 Baidu panorama](https://map.baidu.com/@12616789.42,2610595.30,19z#panoid=09004800121705021605583559B&panotype=street&heading=281&pitch=-8), the green sign to the left of the entrance reads 湖景居 and LAKE VIEW. People are walking along the pale path between high white walls. A [property description for 祈福新村湖景居](https://m.kfang.com/gz/ershoufang/4705343.html) also describes a short walk through the neighbouring 湖畔豪庭 villa district to the lake. The sign identifies the route toward 湖景居. It does not identify either adjacent villa or establish current access rules.

The narrow passage through the eastern gardens is visible in the Esri Wayback tiles [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227775/427185) and [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227775/427185). These are imagery layer numbers. The aerials and the [earlier villa survey](hupan.md) agree on a break in the garden walls between two rows of homes. The map records the eastern part as a 2 m footway, path 720. The [existing garden model](../hupan-paths.js) continues it to 豪景西路.

## What the photographs resolve

* [The entrance](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800121705021605583559B&from=PC) has capped stone piers, dark wall lights, a short vine-covered pergola, paired pots and an irregular stone threshold. [At the kerb](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021605583559B&from=PC) three bright metal posts stand on the square paving. The red no-entry sign stands on the right. The small green nameplate and triangular warning sign are on the left.
* [Approaching from the south](https://map.baidu.com/@12616790.27,2610585.57,19z#panoid=09004800121705021605570639B&panotype=street&heading=299&pitch=-8), a darker fieldstone facing runs between pale posts. Low coloured foliage sits below taller clipped bushes. The smaller sign in this bed is too indistinct to reproduce accurately. The [north view](https://map.baidu.com/@12616789.42,2610609.16,19z#panoid=09004800121705021606002289B&panotype=street&heading=248&pitch=-6) shows the grass verge, palms and the low kerb.
* Turn east from the [north](https://map.baidu.com/@12616789.42,2610609.16,19z#panoid=09004800121705021606002289B&panotype=street&heading=90&pitch=-15) and [south](https://map.baidu.com/@12616789.42,2610595.3,19z#panoid=09004800121705021605583559B&panotype=street&heading=90&pitch=-15) cameras to see parallel parking under the trees beside the lake. White lines separate the cars.

## Fitting it to the ride

The [passage model](../lakeview-passage.js) connects the end of the existing villa paving at x 222 to the west edge of 环湖西路. It leaves the road and footway centrelines unchanged. The pergola, pillar spacing, planting, tile courses, plaque lettering, warning symbol and colours are estimates. For cycling, the central bollard sits lowered in its socket. The two outside posts frame an open line through the entrance.

Two parked cars formerly occupied the villa side. One crossed the riding line about 3.5 m into the footway. The cars now occupy two estimated lake-side spaces with a gap opposite the gate. Four trees from the original survey that the villa overlay had hidden reappear on the verge. The local plant and car records keep their original counts.

Run `node --test tests/lakeview-passage.test.mjs tests/hupan-paths.test.mjs tests/lakeview-east.test.mjs`. The [checks](../tests/lakeview-passage.test.mjs) cover the first 祈福新邨 polygon, post clearance, both pavement joins and the car tyres in both graphics modes. Browser rides covered the passage and the adjacent stretch of 环湖西路 in both directions with moving traffic switched off.

## Stone facing and the tiled approach

[Look west from the road](../index.html#survey/232/697.1/270/-7/65/1.7). The 2017 entrance and kerb views above show the change from square paving to stone under the pergola. The northern fieldstone panels and raised path edge had their faces reversed, so their lighting flipped when viewed from outside. Both now face outwards. The tile spacing and the exact points where the walkway widens remain estimates.

The paving now follows the two changes in width and the terrain break at x 230. The 42 cross joints remain visible. Running the lengthwise joints through each flat section reduces the path mesh from 1,212 to 220 triangles in both profiles. The source module grew by 139 bytes with gzip at level 9, with no new textures or materials.

The [passage checks](../tests/lakeview-passage.test.mjs) compare the mesh against the terrain and verify the direction of both stone faces and path edges. Desktop Chromium and mobile WebKit covered 39.87 m from the road through the gate to x 216 and back, with a maximum height change of 1.23 cm per simulation step.

## Trailing vines seen from the street

[Stand in front of the pergola](../index.html#survey/229/697.18/270/5/65/1.65). In the [upper entrance view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800121705021605583559B&from=PC), fine shoots hang well below a dense line of foliage. The [lower panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021605583559B&from=PC) shows spreading leaves above the ridged urn beside the left pier. The [approach from the south](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800121705021605570639B&from=PC) shows palms and the garden wall. These May 2017 views do not resolve individual stems. Shoot lengths, leaf angles and the repeated planting at the two northern pergolas are estimates.

Previously the single-sided leaves faced down and their normals pointed straight up. The urns now show the upper surfaces of the leaves. The hanging sprays alternate between upper and lower surfaces so they show from both directions. Each stem meets the first and last leaf. Two crossed strips replace each closed box, reusing the existing double-sided material. The [tests](../tests/lakeview-passage.test.mjs) check all three pergolas.

Across the three entrances, the stems save 2,184 triangles and 4,368 vertices in full mode and 1,296 triangles and 2,592 vertices in compact. The module grew by 292 bytes with gzip level 9. No new textures or changes to the path or collisions were needed.
