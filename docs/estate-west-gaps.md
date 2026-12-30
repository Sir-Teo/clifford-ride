# 青怡居 and the western residential streets

[Walk in from the west](../index.html#survey/-338/-255/116/-3/65/1.9) · [North opening](../index.html#survey/-315.9/-264/176/-8/66/2.05) · [East opening](../index.html#survey/-293.8/-238.3/259/-9/65/1.88) · [View from above](../index.html#survey/-314/-237/350/-85/68/95)

## The five 青怡路 records

* **68, the central roundabout.** A [2013 guide](https://www.gzmama.com/thread-3687017-1-1.html) identifies the large kettle. Look below the green notice in [Fang’s ground photograph](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/25/17b3a2cc-628a-4a9e-9e0a-7d47deeae17d/1400x1050.jpg?t=1). The foot track runs across the grass outside the clipped hedge. Another worn patch leads up to a break in the greenery. The file path says November 2019. The capture date is unknown.
* Compare the [2021](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227761/427178), [2022 east](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227761/427178), [2022 west](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227761/427177) and [2025](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227761/427178) Esri releases. The earlier views show three short approaches to the light rim from north, east and west. They are less distinct in 2025. These are archive release years. Present access is uncertain.
* The previous hedge blocked every approach. The [new model](../qingyi-circle.js) opens three roughly 2 m gaps, follows the dirt track around a 19.53 m radius and stops the walker at the coping. All dimensions and the continuous loop are estimates. The alignment follows the [existing road fit](qingyi-circle.md) centred at (−314.5, −242.45) in metres east and south. This absorbs about 4 m of offset from the imagery. Baidu’s [converted street positions](qingyi-north-gate.md) locate the approaches independently.
* [Two](https://gz.zu.anjuke.com/fangyuan/4836983226146826) [listings](https://gz.zu.anjuke.com/fangyuan/4873786069246977) describe tables and seats in the central square. The wording overlaps, so treat them as one report. The two stone tables, slatted seats, sizes and positions in gaps between parked cars are illustrative.
* **90 and 77, northern return and avenue.** Preserve the inner parking and tree group, direct avenue and [pedestrian connection](qingyi-north-gate.md). The 2017, 2019, 2021 and 2022 views on 鸿福路 establish the changing entrance. They give no clear angle down the whole avenue.
* **573 and 574, southern avenue and return.** Keep the [inner and outer parking](qingyi-ring.md), canopy and [entry](qingyi-entry.md). Compare both May 2017 views at [绿怡南路](qingyi-junction.md). Neither those views nor the aerials resolve every parking position. The carriageways and their graph stay unchanged.

## The 135 roofs without a nearby camera

The [index](estate-survey.md) counts roofs with no reviewed camera within range. These buildings already exist. Grouping the roof centres by district and the 青怡居 entries by street yields the following review.

| District and count | Evidence and decision |
| --- | --- |
| 青怡居 105 | 一街 6, 二街 14, 三街 14, 五街 14, 六街 10, 七街 14, 八街 14, 九街 14, 十街 5. The aerial strip from rows 227757 through 227765 supports the staggered apartment ends along the avenue. Retain the [repeated porches](qingyi-fronts.md) and [Sixth Street end treatment](qingyi-circle.md). Individual rear glazing, doors and garden walls remain estimates. |
| 海晴居 16 | Thirteen western roofs near x −903 to −838, two near −698 and one near −559. The paired [channel views](haiqing-channel.md) show the roadside bank. Preserve the [current housing rows](haiqing-evidence.md). The tree cover precludes assigning new rear entrances or claiming a water level. |
| 山泉居 8 | The western group spans x −1330 to −1258 and z 131 to 337. Keep the [signed fork](shan-forks.md) and existing [residential treatment](shanquan-evidence.md). The May 2017 junction views do not establish interior shortcuts or block-specific materials. |
| 迎风阁 6 | 2, 3, 5, 6, 7 and 8栋. Retain the [landing and crossing](breeze-landing.md) and [curving frontage](breeze-evidence.md). The roadside pair cannot resolve the enclosed sides of those six buildings. |

Bilibili storyboard checks of [Line 1](https://www.bilibili.com/video/BV19h4y1D7Ha/), [the Higer fleet](https://www.bilibili.com/video/BV13g4y1A715/) and [the bus compilation](https://www.bilibili.com/video/BV1iv411u7y4/) did not establish a view inside the fountain circle. No shop lettering, stop or residential detail was transferred from those frames.

The walking check followed 90 → 77 → 68, made a full circuit on the track with a visit to each opening, then returned south along 573 → 574. Desktop and touch-size runs kept the same walker throughout. The [geometry test](../tests/qingyi-circle.test.mjs) checks clearance past both seating groups and the continuous water barrier.

## Metalwork on the centre island

[Look across the cups from the east gap](../index.html#survey/-299/-239/281/5/28/2.4). In the [3072 × 2304 photograph](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/25/17b3a2cc-628a-4a9e-9e0a-7d47deeae17d/4000x3000.jpg?t=1), compare the lower edges of the two cups on the right around (1790, 1530) and (1870, 1540) pixels. A short zigzag runs beneath the crossed ribs. The lid also has a patterned edge. The spout has a row of lighter spots around (1520, 1290). The game represents these as small brass studs. Their number, the treatment of the far side and the repetition of the trim are estimates. The photo does not establish an active water jet.

The raised trim and studs reuse the existing metal batch. Reducing the radial segments on the supports and main pot saves 72 triangles after the additions. A desktop render with a shadow refresh fell by 144 triangles at the linked view and kept 537 draws. The [walk from 六街](../tests/estate-kettle.cjs) covered 200.82 m through all three openings on Chromium desktop and touch WebKit. Neither run had a WebGL error or a height change above 10 cm.
