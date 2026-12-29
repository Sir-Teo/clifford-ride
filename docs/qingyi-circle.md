# 青怡居 · Kettle fountain on 青怡路

[Look west across the pool](../index.html#survey/-291/-238.2/280/7/47/1.75) · [Approach on Sixth Street](../index.html#survey/-268/-243/271/3/56/2.42) · [Look down on the turning circle](../index.html#survey/-314.5/-202/0/-49/67/53)

The [local survey](estate-survey.md) has no Baidu preview within 14 m of roads 68, 77, 90, 573 or 574. Footprints 369 and 408 have no preview within 45 m. Fresh Baidu checks at the four sides of the big circle and on the north and south approaches returned no panorama at level 18. The six approximate game positions checked were (−314, −282), (−280, −241), (−314, −208), (−350, −243), (−314, −493) and (−314, −15). Coverage could differ on other dates or at other points.

## Identifying the site

A [2013 neighbourhood guide](https://www.gzmama.com/thread-3687017-1-1.html) describes a large kettle fountain at the centre of 青怡居. [Fang’s ground photograph](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/25/17b3a2cc-628a-4a9e-9e0a-7d47deeae17d/1400x1050.jpg?t=1) shows a tipped metal pot with a raised lid, a long spout and a loop handle. Five smaller cups are visible on low pale supports. The pool has a light rim, two colours of clipped foliage, a green notice and cars parked around it. The image path is dated November 2019. The capture date is unknown.

[Esri’s central tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227761/427178) and its [western neighbour](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227761/427177) resolve the turquoise pool and the parking ring. At this latitude a pixel is about 0.275 m. Across both tiles, the outside of the pale rim spans about 110 pixels and the grass inside the parked cars about 172 pixels. The rim centre falls about four metres north of the mapped road centre. The [model](../qingyi-circle.js) fits a 30.06 m rim concentrically inside road 68 so the parking and openings remain clear of the carriageway. The water is horizontal even though the road falls towards the southeast.

The [northern loop](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227757/427178) at road 90 also has cars parked nose-in around a much smaller group of trees. The [southern loop](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227765/427178) has more canopy. The [later parking pass](qingyi-ring.md) identifies both the inner stalls and the short northwest row there.

## Looking west from the track

The [large Fang image](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/25/17b3a2cc-628a-4a9e-9e0a-7d47deeae17d/4000x3000.jpg?t=1) resolves a diamond lattice up the neck, a zigzag around the belly, a stepped finial and crossed ribs on all five cups. Compare the [metalwork](../index.html#survey/-299/-239/281/5/28/2.4) and [green sign](../index.html#survey/-295.5/-235.74/289/-10/51/1.55). In the 3072 × 2304 image, the board at approximately (2250, 1645) pixels reads 警示 and Warning. The smaller lines remain indistinct. The game uses short strokes for them. The opening lies just to the right of the post. That order places the sign on the southern side of the eastern opening, near (−297.6, −236.4) m, assuming the west-facing view above. The precise location and repetition of the metal patterns around the far side are estimates.

The [2025 walk at 01:12](https://www.youtube.com/watch?v=KLUIBBCgL94&t=72s) through [01:48](https://www.youtube.com/watch?v=KLUIBBCgL94&t=108s) shows the radial parking and turn north. The previews do not resolve the notice. The [adjacent Baidu views](qingyi-north-gate.md) on 鸿福路 show the opening into 青怡居 but cannot verify the fountain from there.

The model reuses vertices on the cup ribs and turns their faces outward. The metal batch gains 34 vertices and 296 triangles. Replacing four box strokes with one 155 × 108 pixel sign brings the net change to 250 triangles and one extra draw when visible. Desktop Chromium and phone WebKit both walked 90 → 77 → 68 → 573 → 574, including a full circuit of the track and each gap in the hedge. The same walker remained active, with no blockage or WebGL error. The largest change in foot height was 11.2 cm.

## The two planted borders

[Face the kettle from the worn track](../index.html#survey/-293.83/-232.37/296/8/54/1.79). Compare the [street photograph](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/25/17b3a2cc-628a-4a9e-9e0a-7d47deeae17d/4000x3000.jpg?t=1) around the warning plate. Small, pale leaves hang over the front of a low green hedge. A higher row of pointed, burgundy leaves hides the near basin wall. The palms across the pool rise to about the third or fourth storey. The photo URL is dated November 2019. The shooting date is unknown.

Wayback [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227761/427178) and [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227761/427178) show the dark circular bed, pale perimeter track and gap towards 六街. The photo and the earlier ground-level walk give better scale than either overhead view. Heights, irregularity, species and the new camera position are estimates.

The [border renderer](../qingyi-borders.js) uses one locally drawn 256 × 256 texture. The two rings use 1,080 triangles in place of 180 bushes with 60 triangles each. The compact view linked above with a shadow refresh went from 1,218,169 to 1,204,415 triangles and from 462 to 464 calls. The [walk](../tests/estate-kettle.cjs) covers 179.69 m including each of the three openings. Both Chromium and touch WebKit returned to 六街 with the same walker and a maximum step under 10 cm.

## Apartment ends and limits

The towers behind the low buildings and the side lane suggest a view west towards 福怡路. The likely flanking apartments are [六街7栋](https://www.openstreetmap.org/way/1427689950) and [六街10栋](https://www.openstreetmap.org/way/1427689989). The two cream wings on the ends facing the pool have stepped cornices around [two broad and two narrow casements with vertical pipes](qingyi-fifth.md). [Another view of a similar end](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/25/e393c506-a2ee-493e-961a-9c102edae629/1400x1050.jpg?t=1) shows the offsets and narrow air conditioner shelves. Both game profiles keep the mapped five floors, outlines and approach roads.

The precise camera location, apartment assignment, palm positions, window spacing, bronze colour, sculpture dimensions, number of hidden cups, bay count and occupancy are estimates. The model uses a still fountain as the photograph shows no running jets. It makes no changes to navigation or access rules. No photographs or street imagery are bundled.

Run `node --test tests/qing*.test.mjs` to check the two apartment ends, pool height, hedge collision perimeter, parking and road clearance. In both 3D modes the [Places approach](map-approaches.md) at stop 13 traversed 67.7 m using the ride controls without a collision. The approach check covers the northeast part of road 68. Both approaches to road 90 were checked visually.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
