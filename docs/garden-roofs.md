# 绿怡花园 · Reading the roofs

The [十八街 ride](https://teozeng.dev/clifford-ride/#ride18) passes the two rows beside the featured courtyard. The [九街 ride](https://teozeng.dev/clifford-ride/#ride9) follows the transition between the detached houses and the wider blocks. North is up in the [garden plan](https://teozeng.dev/clifford-ride/layout.html#corner).

## The two rows on 十八街

Six detached houses face the street from each side. The long wing of the upper floor is on the **west** throughout both rows. From the street, the projecting bay is on the viewer's left when facing north and on the right when facing south. The supplied high-level photographs looking south along the school show how the pale corner piers frame the windows. The balcony photograph gives a much better view of the gate and the road than it does of the neighbouring facades.

In the [Esri World Imagery Wayback viewer](https://livingatlas.arcgis.com/wayback/), the same L-shaped roof pattern is visible on both sides of 十八街. To check it at a reproducible scale, join the level 19 tiles in columns 427184 and 427185, rows 227757 and 227758. In the resulting 512-pixel square for edition 45134, the first roof is around x 166 and the sixth around x 391 in the northern row. Five intervals of about 45 pixels at roughly 0.275 m per pixel suggest a spacing of 12.4 m. The model uses 12.23 m. The 18 to 22 pixel difference between the two front eaves suggests a setback of about five to six metres.

* [Edition 45134, northwest tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227757/427184) and [northeast tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227757/427185) show the projecting rooms and the light areas over the eastern terraces.
* [Edition 13192, southwest tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227758/427184) and [southeast tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227758/427185) show the opposite row.

The [roof mesh](../garden-row-roof.js) follows the footprint around the inside corner. On 十八街 the two arms use the same slope. The narrower arm has a lower ridge, a short diagonal hip connects it to the main ridge and the inside valley stays open. The [villa model](../garden-villa.js) carries the deck back to recessed doors. Some terraces are screened, some have a light canopy and others have an open rail. The [corner view in the local property gallery](https://pic1.ajkimg.com/display/ajk/4f4e39e4b4d8edfc20d05874b445e4d6/800x600.jpg) and the [other detached rows](garden-terraces.md) informed the white bands, dark metalwork and glazed corner treatments.

## Seven rows of four broad roofs

The cover of [中山珠海Andy仔房產's aerial](https://www.bilibili.com/video/BV1nP4y1F7Xw/) looks north, with the school on the right. Count back from the four broad roofs immediately behind the trees. The first has a very pale southeast corner, the next has a faded southwest corner and the other two carry tilted blue panels. On the next row back, the second roof has a dark southwest corner and the easternmost one has two contrasting light areas and a pair of panels. The [storyboard previews](bilibili-references.md) show the change back to six houses across near 九街.

The same columns of Wayback imagery, now rows 227763 through 227766, cover all seven broad rows. Compare [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227766/427184), [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227766/427184) and [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227766/427184) at the southern end. The colour and extent of the pale areas change. Where they differ, the model favours the cover photograph for the two rows nearest the camera.

The [row table](../garden-rows.js) lists the sectors of each roof in northwest, northeast, southwest and southeast order. The [broad house model](../garden-block.js) follows the hip on each side of a repaired corner. The panels are represented as solar hot-water collectors with a cylinder and rack. Both orientations tilt south. On the north side the rear feet are longer to account for the roof falling away under the rack.

## Limits and checks

Wayback numbers identify imagery editions. Exact photography dates for these tiles are unconfirmed. Small changes in viewing angle, building height and registration shift roof edges relative to ground-level features. The imagery supports the row count, orientation, scale and several distinctive repairs. Exact materials, pitch, room layout, collector technology, window divisions and individual renovations remain estimates. The project stores the model parameters and geometry. No imagery or video frames are needed at runtime.

Run `node --test tests/garden-*.test.mjs` to check roof continuity, texture scale, terrace depths, facade clearances, solar supports, lane geometry and the balcony sightline.

## Comparing the two camera angles

Use the [overhead view](https://teozeng.dev/clifford-ride/#luyiroofs) to check the two six-house rows. The [south-facing view](https://teozeng.dev/clifford-ride/#schoolside) starts above the north end of 学院路. Its 46° vertical field of view and height were estimated from the relative positions of the gate canopy, the board beside the track and several near roof centres in the 4∶3 photograph. It preserves their order, with some differences in spacing and elevation. The camera is independent of the bike and the balcony. The guided ride starts on the ground with its own field of view.
