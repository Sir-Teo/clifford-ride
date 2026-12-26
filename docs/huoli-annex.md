# The L-shaped building north of 活力花园二期

[Look down from the east](https://teozeng.dev/clifford-ride/#northwing) or ride south from the covered yard on the divided street toward the [two eastern towers](huoli-layout.md). The long wall on your right has two groups of projecting horizontal ledges. A lower roof comes forward near the far end. Looking back from the south, three narrow strips of windows occupy the middle of the end wall. A second group overlooks the recessed court.

## Evidence

The [original outline](../huoli-layout.js) covers 920 m². The head is 28 × 18 m and the return is 16 × 26 m. The six corners remain fixed. We compared five dates of [Esri World Imagery Wayback](https://livingatlas.arcgis.com/wayback/) near 113.32495° E, 22.97245° N. The table gives local image dates and edition numbers. Both tiles in each pair are at zoom 19, column 427185.

| Image date | Edition | Row 227753 | Row 227754 | Useful feature |
| --- | --- | --- | --- | --- |
| 2017-04-01 | 239 | [North](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/239/19/227753/427185) | [South](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/239/19/227754/427185) | Pale parapets outline the two roof sections and the raised enclosure. |
| 2019-03-04 | 29260 | [North](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/29260/19/227753/427185) | [South](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/29260/19/227754/427185) | An oblique view shows the deep bands on the east wall and the openings at both south ends. |
| 2021-12-10 | 45134 | [North](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227753/427185) | [South](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227754/427185) | The separate low projection has a dark patch at its outer southern corner. |
| 2022-04-06 | 13192 | [North](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227753/427185) | [South](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227754/427185) | The near-overhead angle separates the low roof from the upper ledges. |
| 2025-04-02 | 12718 | [North](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227753/427185) | [South](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227754/427185) | The roofs have darkened and trees screen much of the east side. |

## Interpretation

The [2021 imagery metadata](https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2022_r15/MapServer/4/query?geometry=113.32495%2C22.97245&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json) gives a nominal accuracy of 5 m. Roof displacement and differing camera angles add uncertainty. Repeated shapes give better evidence for proportions than for absolute position. The five levels and 16.5 m parapet height remain estimates. The small enclosure anchors the southwest part of the head. We interpreted the wedge on the north side as an awning. The precise placement of doors, windows, vents and drains is inferred. The available views do not establish an address, use or connection to the nearby towers. The building stays unnamed.

The [model](../huoli-annex.js) narrows the eastern projection to about 6 × 9 m to leave room for the mapped vehicles. It adds a collision outline under this roof and clears the plants that intersect it. The separate narrow cover west of the court has uncertain clearance and remains unmodelled. No source imagery ships with the ride.

Run `node --test tests/huoli-annex.test.mjs tests/huoli-layout.test.mjs` to check the outline match, window grouping, surface orientation, plant clearance and road setbacks.
