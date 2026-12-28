# The three low roofs east of 青怡路

[七街 facing the road](../index.html#survey/-311/-305/90/9/55/1.8) · [七街 threshold](../index.html#survey/-299/-325/146/6/55/1.95) · [五街](../index.html#survey/-294.8/-171/0/5/65/1.93) · [九街](../index.html#survey/-293/-477/0/8/60/1.9)

Three buildings inside 青怡居 stand out in a run of five-storey walk-ups. Each has a straight rectangular outline about 18.8–18.9 × 13.0 m and a dark deck set just inside a light parapet. The [footprint ledger](footprint-sources.md) has no level count for any of these ways. All three received five floors from the district default. This pass keeps the original map addresses and corner coordinates, with the same walls for collision.

## Height check

Compare the same feature in Esri Wayback releases 13192 and 45134 at zoom 19. Tile edges are 256 pixels and the local scale is approximately 0.275 m per pixel. The table records approximate movements in pixels east and south, using the second image minus the first. The contrast around the northern and western roof edges remains usable despite foliage. The pale rim of the [central pool in 13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227761/427178) and [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227761/427178) provides a local near-ground reference. Include the adjoining tile to the west for its whole outline.

| Source | 13192 | 45134 | Roof displacement | Nearby five-storey reference |
| --- | --- | --- | --- | --- |
| [291 五街12栋](https://www.openstreetmap.org/way/1427689872) | [Tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227762/427178) | [Tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227762/427178) | −9, −1 | 320 at −15, −8 |
| [374 七街9栋](https://www.openstreetmap.org/way/1427689955) | [Tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227760/427178) | [Tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227760/427178) | −7, +1 | 421 at −13, −5 |
| [373 九街12栋](https://www.openstreetmap.org/way/1427689954) | [Tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227758/427178) | [Tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227758/427178) | −8, −1 | 418 at −14, −8 |

The pool shifts about −3, +6. Removing this registration shift leaves roughly half the apparent height displacement for each rectangular roof. For example, projecting (−4, −5) onto (−10, −11) for 七街 gives 95/221 or 43%. At a reference height of 16.5 m this suggests about 7.1 m. The corresponding estimates at 五街 and 九街 are about 8.2 and 8.0 m. Local image distortion, slope, shadows and individual pixel choices can move these estimates by metres. The model uses a shared 7.75 m parapet above the sill. Two in the map's floor field is a height category. Actual storey counts and uses remain unknown.

## Street-level interpretation

The four [蝶舞轩](diewu-ends.md) and [康怡居](kangyi-ends.md) reference blocks 966, 993, 1062 and 1063 are about 18.3 × 12.9 m before road trimming. They have similar dark recessed roofs. A [May 2017 side view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030949127859B&from=PC) shows banks of blades on a pale wall. This is an architectural analogy. No close photograph confirms louvres on the three 青怡居 rectangles. Blade pitch, slender ribs, recessed deck colour, single paired door, canopy and paving are estimates. The [青怡居 walk at the north turn](https://www.youtube.com/watch?v=KLUIBBCgL94&t=108s) shows trees and parking. The [green 七街 marker](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/25/e393c506-a2ee-493e-961a-9c102edae629/4000x3000.jpg?t=1) stands by a different, deeply notched apartment across the passage. Its projecting porch and bowed balconies stay with the taller form.

The closed doors face their address lanes, offset to clear existing trees. Both modes connect all three landings to the estimated passages. The riding surface follows the same pavement from the aprons on 青怡路 to the thresholds. No entry sign, access permission or additional route is implied. Run `node --test tests/qingyi-low.test.mjs tests/qingyi-lanes.test.mjs tests/qingyi-site.test.mjs` and `node tools/compact-map.mjs --check`.

Map data © OpenStreetMap contributors, ODbL.

[Lianjia’s description of 青怡居](https://m.lianjia.com/news/gz/xiaoqu/2110343238599347.html) gives 163 buildings and 3,260 dwellings. The resulting count of 163 apartment buildings among the 166 labelled outlines is consistent with that figure. The listing does not identify any individual low roof, establish its function, or give a measured height.
