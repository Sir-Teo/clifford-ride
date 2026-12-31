# 湖景路 · the two western entrances to 湖畔豪庭

On road 622 the two kerb openings follow the projected walk axes at Z 442.8 and 697.9. Each opening extends 1.32 m either side of its axis on the east kerb. The western kerb stays intact.

The [north walk](../index.html#survey/114/443/90/-9/68/2.3) and [south walk](../index.html#survey/116/698/90/-8/68/1.82) meet 湖景路 between the parked cars. Both paths now pass through breaks in the kerb, between steel posts and two tiers of clipped planting. The narrow strip continues between the [existing villa walls](hupan.md).

## Reading the entrances

* **715** · The [3 May 2017 camera](https://map.baidu.com/@12616658.03,2610875.49,19z#panoid=09004800011705030935443049B&panotype=street&heading=105&pitch=-8) sees a cyclist on the pale paving, a pair of thin unpainted metal posts, striped outer posts and a no-entry disc beside the path. The high hedge steps down beside the kerb. A utility cover is visible farther along the walk. Its exact position is uncertain.
* **719** · Compare the [north angle](https://map.baidu.com/@12616658.96,2610602.75,19z#panoid=09004800011705030934597509B&panotype=street&heading=131&pitch=-14) and [south angle](https://map.baidu.com/@12616658.96,2610596.41,19z#panoid=09004800011705030934583999B&panotype=street&heading=68&pitch=-13) from the same day. A parked black car hides part of the opening in the first. The second reveals the red circle around the dog silhouette and the steel posts behind a pushchair. The small green plaque is too soft to transcribe. The model reproduces the discs as period street furniture.
* The [north](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227771/427184) and [south](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227775/427184) aerials and [Wayback 45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227775/427184) show the gaps between plots. They cannot locate individual poles. I fitted each pair to the corresponding mapped footway axis in local metres, leaving 1.69 m between centres. Widths, paint wear and setbacks are estimates. The Baidu links keep their native coordinates.
* The opposite entrances on [716](https://map.baidu.com/@12616789.36,2610879.79,19z#panoid=09004800121705021606440209B&panotype=street&heading=275&pitch=-8) and [720](https://map.baidu.com/@12616789.42,2610595.3,19z#panoid=09004800121705021605583559B&panotype=street&heading=277&pitch=-8) have a different arrangement of round posts, planting and overhead frames. I kept the existing east portals.

## Other reviewed streets

The [倚湖湾 approach](https://map.baidu.com/@12616778.38,2610396.89,19z#panoid=09004800121705021556151789B&panotype=street) and [drive 623](yihu-east.md) retain their existing paving and access. The nearest available [southern angle at 天湖居](https://map.baidu.com/@12617915.11,2610927.44,19z#panoid=09004800121705021659422279B&panotype=street) is outside the internal bend of 241. Trees obscure the plot boundary. No new lane or driveway was inferred.

## Local checks

Roads 241, 330, 331, 623, 715 and 719 completed all 24 directional runs across both profiles on the first try. Full and compact Chromium and 390 × 844 WebKit walked both entrances in both directions and the length of 330 and 623. Peak height change was 5.1 cm. The [tests](../tests/lakeview-crosswalks.test.mjs) check kerb gaps, post offsets and hedge setbacks. The module adds about 1.2 kB compressed. Thirty-one boxes, 31 cylinders and 140 flat sign triangles use existing materials. Compact views retained 663 and 626 draw calls respectively.

## The plaque beside path 719

[Look east from the kerb](../index.html#survey/120.4/697.86/86/-6/68/1.58). The [left panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030934583999B&from=PC) from 3 May 2017 shows a green plaque with a pale edge and yellow corners on the tall hedge. The dog sign has a slash running down to the right. The [adjacent panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030934583999B&from=PC) shows dark rectangular feet on the steel posts. The plaque stays blank because its lettering is unreadable. Its 46 cm width, height above the hedge step and the same foot plates at 715 are estimates.

The sign paint now uses flat faces. Four rectangular foot plates replace the round collars. The two entrances together use 29 boxes, 27 cylinders and 160 flat triangles. That totals 1,360 triangles, down from 1,492, with no new textures. [Both arch walks](../tests/hupan-arches.cjs) now include the kerb approaches, covering 178.67 m in total with a peak step of 11.54 cm in desktop Chromium and touch WebKit.

## Joining the two pavements

The [view from the north](https://mapsv0.bdimg.com/?qt=pdata&pos=4_2&z=5&sid=09004800011705030934597509B&from=PC) and [view from the south](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030934583999B&from=PC) show pale square paving between the posts at 719, continuing out to the street. The new [south](../index.html#survey/117.6/698/90/-16/70/1.82) and [north](../index.html#survey/117/442.8/90/-16/70/1.82) approaches carry the villa tile pattern across the kerb openings. The portal locations follow the mapped paths. The exact levels, the 1.5 m transitions and the matching tile treatment at 715 are estimates.

Previously the walking height changed from 26 cm above terrain on the pavement to 9 cm on the crossing. The kerbs, paving and contact heights now share a slope down to a 15.6 cm landing. The steel foot plates sit on the new tiles. The existing stripes on each reflector wrap a single shaft with only the visible top capped. This saves 296 triangles across four reflectors before accounting for the paving. In the south view the whole scene drew 120 fewer triangles on desktop and 112 fewer on mobile at the same draw counts.

[Surface tests](../tests/lakeview-thresholds.test.mjs) compare the contact height with the rendered triangles in both profiles. The [1,405 m walk](../tests/estate-lake.cjs) now checks the gate approaches separately. Their largest step fell from 14.08 cm to 2.44 cm in Chromium and touch WebKit. The route's largest remaining step, 12.66 cm, was near the south forecourt at (502.1, 823.99).
