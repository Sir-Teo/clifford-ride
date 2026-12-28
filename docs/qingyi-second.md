# 青怡路 · north from the southern circle

[Ride toward 二街](../index.html#survey/-314/11/0/-8/66/2.05) · [Look back toward the circle](../index.html#survey/-313/-22/178/-3/72/1.9) · [Compare the two parking rows](../index.html#survey/-315/-25/0/-84/59/64)

This stretch of road 573 lies between apartment rows in 青怡居. From the [internal entrance](qingyi-entry.md), pass the [planted turning circle](qingyi-ring.md) heading north. All fitted details lie over 400 m inside the estate outline. The survey found no close Baidu panorama here. The positioning below is based on Esri Wayback imagery at about 3.64 pixels per metre.

| Release | Source and reading |
| --- | --- |
| 12718 | [South end](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227765/427178) shows two broad ochre bands across the lane. [Next tile north](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227764/427178) shows perpendicular spaces on the west and a thinner eastern row with a wider pair toward the north. |
| 13192 | [Southern approach](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227765/427178) also shows a faint yellow patch. [Beside 二街](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227764/427178) two narrow paths are visible at about z = −18 on the west and z = −53 on the east. [Western continuation](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227764/427177) disappears into tree cover. |
| 45134 | [The row ends](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227764/427178) and [the approach](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227765/427178) show different occupancy and less distinct paint. |

**Interpretation.** The pair of yellow bands resembles the treatment on the far side of the circle. The aerials alone do not establish a raised surface or the pattern of individual teeth. The game estimates a single 5 cm speed table with two rows of ten triangles, centred 13.5 m from the start of road 573 at z ≈ −7.9. The width, parking pitch, car headings, pavement colour, planting and short garden approaches are estimates.

The [model](../qingyi-second.js) retains the 5.5 m survey line and adds flush 1.07 m shoulders on each side. The two new approaches stop near the last visible sections of path. They do not add through roads. The existing [inferred access strip](qingyi-lanes.md) remains clear at 二街. The corresponding gap in the parked rows is a gameplay allowance. Five former oblique templates give way to 17 parked cars.

The [local tests](../tests/qingyi-second.test.mjs) check the two bands against wheel contact, the parking envelopes against both the travel line and the private passage, and all 68 tyre contacts in both graphics modes. The [speed tests](../tests/speed-humps.test.mjs) compare every top vertex against the actual road and shoulder triangles.
