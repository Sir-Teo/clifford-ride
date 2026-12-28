# The two-storey roof west of 海晴居 drive 457

Between section 51 and the parking row is a separate white building. The previous game showed grass and the lower windows of the six-storey building behind it. The new outline runs from (−808.29, 277.57) to (−802.17, 293.73). This is an internal building inside the estate and the 海晴居 district. Neither the street views nor the overhead images establish a use or address, so the map shows its footprint and two floors without a label.

## Evidence and limits

* [Baidu, 3 May 2017, north end](https://map.baidu.com/@12615671.71,2611062.42,19z#panoid=09004800011705031000347899B&panotype=street&heading=270&pitch=3) shows the recessed entrance under a thin canopy, a paved spur, the glass blocks and staggered white planting boxes.
* [One camera farther south](https://map.baidu.com/@12615671.72,2611053.04,19z#panoid=09004800011705031000372819B&panotype=street&heading=270&pitch=3) resolves four paired groups of windows along the east face, outward-opening upper lights, white railings, small extraction fans in the lower pairs and two strips of glass bricks. The visible grid is three by nine. [The next clear broadside](https://map.baidu.com/@12615671.72,2611046.14,19z#panoid=09004800011705031000397339B&panotype=street&heading=270&pitch=3) shows tilting vents, a three-lantern post, a clipped bed between parked cars and several layers of eaves beneath the red tile.
* [The bend](https://map.baidu.com/@12615675.12,2611034.68,19z#panoid=09004800011705031000432759B&panotype=street&heading=315&pitch=3) and [the reverse view from the south](https://map.baidu.com/@12615680.27,2611028.09,19z#panoid=09004800011705031000455009B&panotype=street&heading=315&pitch=3) separate the two-storey end and its second entrance from the taller flats to the west. Parking and palms obscure part of the walk.
* [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227769/427171) and [Wayback 239](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/239/19/227769/427171) and [29260](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/29260/19/227769/427171) support a narrow red perimeter with a flat centre, about 22 by 57 pixels or 6 by 16 metres at this latitude.

The fitted walls measure 6.12 by 16.16 m. The crest rises 7.14 m above the central datum. Dimensions, hinged angles, materials, plant species and exact walk alignment are visual fits. The west face repeats the east rhythm as an estimate because of the narrow space beside 51. The door sills follow local ground independently. The roof stays level.

## Reproduction

Use the survey view at (−793, 279), heading 270°, then (−790, 296.7), heading 302°. Inspect the north walk looking south from (−803, 271.9) and the south door from (−805, 302). The two short spurs use the same section limits for ground contact and paving. The southern one opens between bays at z 292.51 to 294.61. Remove the generated bench from this opening in the full renderer. Seven shrubs and three trees move locally. All existing vehicles stay in their bays.

Both renderers share the new geometry. The appended map and survey records preserve existing indices. No compact shell is required. Run `node --test tests/haiqing-annex.test.mjs` after regenerating the map. The tests cover the two boundaries, surface contact, approach clearances, map footprint and checks against changed survey data.
