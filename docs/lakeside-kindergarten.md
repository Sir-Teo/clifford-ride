# 祈福倚湖湾幼儿园 · Lakeside Road

[Ride north along 倚湖路](../index.html#lakeside). The ride follows the street for 203.5 metres and stops opposite a red and white gate. Turn right through the opening, bear right around the slide and follow the blue court to the projecting lobby. The [map comparison](https://teozeng.dev/clifford-ride/layout.html#yihu) shows both the dark L-shaped roof and a [separate pale building with a green court](east-court.md) uphill.

## Locating the building

- The school's [contact page](https://www.cliffordipkindergarten.com/english/contact-us/) gives the Chinese name and Lakeside Road. Its [history](https://www.cliffordipkindergarten.com/english/our-school/history/) describes the move to its own campus in 2014. A [school directory](https://www.shangnaxue.net/school/1338392944303968258.html?cid=104) places the entrance opposite 倚湖湾16幢. That directory mixes several schools in its gallery, so the model draws details from the school's own photographs.
- [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) at zoom 19, columns 427191–427195 and rows 227773–227777, places the wider dark roof just east of the bend and beside the curved apartment towers. The school marker lies on this roof at (728, 711) in game metres. It remains in its original location. The model assigns this building to the school. The gate and its angle follow the road near (692.55, 709.92).
- The [facilities photographs](https://www.cliffordipkindergarten.com/english/our-school/facilities/) show a guard window, red piers, white lintel and sliding bars. Two projecting rooms with blue window guards flank the red portico in the history photograph. A matching view in the facilities gallery shows the blue play surface. Both views inform the courtyard frontage. The rooftop play area has high mesh and a view of the curved towers. Separate photos show green lanes beneath steel trusses, a slide and a shallow fenced pool alongside classroom windows.

## Following the photographs

Start at [the gatehouse](../index.html#schoolarch). The blue badge and upper row of Chinese letters stand above the lintel, with the English name below. Metal panels slide in front of the curved guard window. The reference shows a closed entrance. The game gathers the panels to one side so the bike can pass. The open book on the badge is a simplified drawing.

From [the gate](../index.html#kindergate), hold W. Steer right after crossing the threshold, then left as you pass the [spiral slide](../index.html#courtyardplay). A second start on [the play court](../index.html#playride) lines up with the portico. Hold W to pass under the canopy. The older photograph shows paving. The game uses the blue surface in the facilities view. Through [the glass doors](../index.html#lobbydoors) you can see the first flight of stairs and coloured ceiling lights. The lobby is scenery.

Follow the classroom windows to [the splash pool](../index.html#splashpool). The fence, channel drain and shallow rippling surface fit the space between the classroom and the yard. To reach [the covered track](../index.html#sprintlanes) from the gate, turn left inside and follow the gap between the fence and the west end of the building. Turn right under the white trusses. Five numbered lanes pass the yellow window surrounds. The blue terrace remains upstairs.

The [2025 event photographs](kindergarten-events.md) show a wooded edge on one side and three classroom levels on the other. The original roof placement obscured this relationship. The game now uses the northern ten metres of the former footprint as open ground. It keeps the same street, front court and western fence. The name on the inner portico follows the gate for consistency. The precise inscription is unverified. At night the play surface picks up light near the portico and gate. The lighting is illustrative.

## Reconstruction choices

The inner façade faces west into the elbow of the building. Its placement, the arrangement of play equipment, the track's compass orientation and length, window spacing, signs, planting, pool dimensions and exact gate position are estimates. The school photographs establish the features but give no measured plan. The [neighbouring pale roof](east-court.md) is a likely match for 祈福智慧幼儿园. Its footprint remains unconfirmed.

The underlying elevation grid samples the hill every 12 metres. It would bury part of the building. [The terrain adjustment](../lakeside-site.js) sets the lower terrace at 31.32 m and the upper court at 59.4 m, tapering at the edges. The steep wooded strip and its barriers approximate the transition. Both heights are game values. The source survey and school marker remain unchanged.

Run `node --test tests/lakeside*.test.mjs tests/east-court.test.mjs` to check plan registration, terrain, signs, the arrival route, clearance and geometry. Run `node tests/garden-ride.cjs '#lakeside'` against the local game to test the approach. Run `node tests/lakeside-court.cjs` to check the gate turn, straight ride under the portico and villa path in both modes.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Elevation from Mapzen Terrain Tiles and SRTM.

## Two gates beside the bend

[Face the school from the bend](../index.html#survey/674/695/50/-3/62/1.8). The May 2017 Baidu views distinguish three openings. The wide main gate leads onto the blue court. About 25 m up the road is a short driveway towards the staff door, immediately beside a fenced scooter court.

- The [angled view from the bend](https://map.baidu.com/@12617270.04,2610593.85,19z#panoid=09004800121705021552200479B&panotype=street&heading=45&pitch=-6) shows the 学校路段 / 减速慢行 board, black globe lamps, red and white chain and striped posts. The [opposite view](https://map.baidu.com/@12617275.16,2610585.54,19z#panoid=09004800121705021552222119B&panotype=street&heading=65&pitch=-8) shows the yellow painted grid outside the school sign. The game leaves a passage for the rider.
- The [staff entrance](https://map.baidu.com/@12617259.82,2610601.62,19z#panoid=09004800121705021552172659B&panotype=street&heading=60&pitch=-4) resolves the six yellow window frames in two widths, guards, grey lower wall with red squares and downpipe. There is a low hood over a double door beside metal cabinets. A dark mesh fence and clipped hedge divide the scooter parking from the driveway. The scooter models and count of 15 are illustrative. The positions of the gates, raised surfaces and room layout are estimates from oblique views.
- [Parked cars opposite the school](https://map.baidu.com/@12617276.86,2610576,19z#panoid=09004800121705021552242369B&panotype=street&heading=320&pitch=-3) follow the road. Nine spaces now run along the kerb. The [view near 7座](https://map.baidu.com/@12616976.12,2610353.93,19z#panoid=09004800121705021554197799B&panotype=street&heading=270&pitch=-3) also shows parallel parking. Five unmarked spaces follow the tower side. The model estimates their positions.
- At [the western bend near 1座](../index.html#survey/119/874/174/-1/62/1.85), the [no-entry disc](https://map.baidu.com/@12616663.27,2610402.3,19z#panoid=09004800121705021555337189B&panotype=street&heading=165&pitch=0), [no-stopping disc](https://map.baidu.com/@12616665.82,2610394.11,19z#panoid=09004800121705021555317349B&panotype=street&heading=165&pitch=0) and [hedges](https://map.baidu.com/@12616670.11,2610381.96,19z#panoid=09004800121705021555291909B&panotype=street&heading=165&pitch=0) replace six generated vehicles. These signs record a historical view. Current access rules are unconfirmed, so the game retains the existing route directions.

Run `node --test tests/lakeside*.test.mjs tests/parking-grade.test.mjs` to check the car, gate and scooter clearances and the teaching wing.

## Pool and climbing frame geometry

The [splash pool](../index.html#survey/714.5/701/0/-27/76/4.2) keeps six strips of shade from the classroom side. Each strip now spans the whole width. The [climbing frame](../index.html#survey/706/715/356/-11/76/3.2) keeps the estimated locations and heights from the facilities photographs. The blue caps already close the tops of all 20 posts and the court closes their bases. Removing the enclosed faces and merging pool strips saves 444 source triangles. Reusing each cross section of the spiral slide reduces the surface point evaluations from 4,320 to 1,100 at construction.

At the pool, full Chromium went from 1,631,421 to 1,631,265 triangles at 1,496 draw calls and compact WebKit from 532,695 to 532,611 at 632 calls. With the pool change already in place, the climbing frame view dropped 360 triangles at 1,712 calls in Chromium and 200 at 728 calls in WebKit. These live views include moving objects. Small pixel differences remain. The [track walk](../tests/lakeside-track.cjs) covered 184.63 m in both browsers with a maximum step of 7.98 cm. The [geometry tests](../tests/lakeside-details.test.mjs) check the shade bands and both detail ranges of the posts.

## Poolside details and courtyard connections

The school's [facilities gallery](https://www.cliffordipkindergarten.com/english/our-school/facilities/) includes a [poolside photograph](https://image.jimcdn.com/app/cms/image/transf/dimension=960x10000:format=jpg/path/s2dc9dce23e8db94c/image/ia460237c250364cf/version/1457581515/image.jpg). Follow the blue tiles from the single umbrella toward the camera. The shallow bay ends beside the steps, two rails descend at the near corner and a line of white boards covers part of the drain. The two bands of planting sit behind the walkway. The fence below the windows has taller posts at intervals.

The [game view](../index.html#survey/714.5/701/0/-27/76/4.2) keeps the pool filled, so the lowest step and the depth of the basin are hidden. The board count, grip recesses, planting colours and spacing are estimates from one angle. The photo shows an empty basin and does not establish the usual water level or whether the boards are always out.

The exposed drain uses 76 flat slats in the existing nearby trim batch. The old 169 boxes cost 2,028 triangles. The visible slats and paired grip marks together use 236. No additional texture is downloaded. The [return walk](../tests/lakeside-pool-walk.cjs) runs 116.45 m from the gate around the north side of the garden bed to the stair and far end of the pool. The largest step was 8.15 cm in full Chromium and compact WebKit.

The same courtyard connects the [playground shades](lakeside-play.md), [classroom windows](lakeside-facade.md) and [covered track](lakeside-track.md).

## Lamps beside the pool

In the [school photograph](https://image.jimcdn.com/app/cms/image/transf/dimension=960x10000:format=jpg/path/s2dc9dce23e8db94c/image/ia460237c250364cf/version/1457581515/image.jpg) the lamp is just beyond the umbrella, near the end of the pickets. Dark arms support a pale globe with an exposed top. The [pool corner](../index.html#survey/709.7/694.3/302/9/60/2.01) uses that relationship to place the post. The exact offset, four arms, matching lamps elsewhere in the yard and light intensity at night are inferred.

The six globes use one sphere template. Each globe and its cradle use 144 triangles in place of 336 for six stacked cylinders and a cap. The courtyard light texture stores a single brightness channel. At 192 by 216 pixels this saves 124,416 bytes of texel data, with a warm tint applied in the existing shader. The [lighting tests](../tests/lakeside-details.test.mjs) compare the falloff at every texel for overlapping lights and boundary cases.

## Portico after dark

[Look toward the entrance](../index.html#survey/722/717/90/-14/68/1.7) and press T twice from daylight. The existing transom and canopy lights now reach the paving in front of the doormat. The lobby photograph supports a pale floor. The staggered joints, tile size and falloff outside the doors are estimates. The 35 shared vertices use the gate's baked lighting material. The other school tile finish can be replaced during construction of the raised sports field, so the threshold uses the gate material in both profiles.

With the gate's grout and courtyard illumination stored as brightness values, the two base textures together use 188,928 bytes instead of 755,712. That saves 553.5 KiB before mipmaps. The [courtyard walk](../tests/lakeside-court.cjs) compares each movement against the unobstructed acceleration curve, including the initial steps. It checks for sliding at the jambs and follows the bend through to the doors.

Across the [playground](lakeside-play.md), [roof](lakeside-deck.md), [verge](lakeside-verge.md), lights and entrance changes since b54bb907, the eleven minified bundles grew by 1,017 bytes with gzip level 9. In eight matched viewpoints per profile the renderer submitted fewer triangles in 15 of 16 comparisons. One compact gate view rose by 16. Draw calls increased by zero to three depending on which batches were visible. These scene counts include ambient traffic. Frame times were not measured.
