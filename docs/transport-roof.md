# 祈福交通中心 · Transport centre roof

From above, find the striped sphere east of [Clifford Hotel](clifford-hotel.md). The transport centre follows the bend of the roads south of 市广路. The pale roof grid changes width towards the western end. From the street, look for one narrow canopy by the hotel and a second over the two roads south of the centre.

## What the images support

The [municipal environmental filing, figure 3 on printed page 98](https://sthjj.gz.gov.cn/attachment/7/7759/7759625/10033382.pdf#page=111) shows the relationship between the hotel, the broad diagonal roof and the school. For a closer check, [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) at zoom 19 shows long pale beams, shorter transverse runs, bands of dark ribbing and several paired circular forms near the northern edge. Rotate the view about 23° counterclockwise to put the long north wall horizontally across the top. Roof edges sit a few metres off some of the mapped walls in this view. The model keeps the existing six-corner footprint and four floors of record 38.

[Guangzhou’s hotel photograph](https://wglj.gz.gov.cn/img/0/867/867348/8942493.jpg) and [the Hotel Association view](https://20109036.s21i.faiusr.com/2/1/ABUIABACGAAg2rOAyQYozMrkogcw3Ag4sAk.jpg) show the adjoining hotel podium and forecourt. [南方+, 17 September 2025](https://static.nfnews.com/content/202509/17/c11734386.html?enterColumnId=94) identifies a bus boarding point beside the centre at the hotel’s east entrance. Neither the photographs nor the report establishes the use or height of the two narrow roofs in the aerial. The adjoining blue glass hall remains unresolved.

## Reconstruction

The [roof model](../transport-roof.js) fits 150 dark panels between pale ribs and interprets the circular forms as eight grilles. Equipment, colours, the number of panels and structural sections are estimates. The original sign bands and rooftop sphere stay clear of the new geometry.

| Modelled cover | Length × width | Sampled clearance over the game roads |
| --- | --- | --- |
| Hotel side, near Z −936 | 22.36 × 4.85 m | Over 8.5 m |
| Southern diagonal, starting near (801, −887) | 26.6 × 5.65 m | Over 5.5 m |

The hotel side cover reaches the opposite wall in the reconstruction. Its far end is hard to resolve from above. The other cover ends at two piers beyond the far kerb. Both are open underneath. The game assumes no walkable connection between buildings. Five generated trees that intersect their clearances are omitted. Lamps and parking stay in place.

Run `node --test tests/transport-roof.test.mjs tests/hotel.test.mjs` to check the outline, roof fittings, signs, piers, light poles and vehicle clearance. The dimensions describe game geometry only.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
