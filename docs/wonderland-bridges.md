# The pedestrian bridges at 祈福缤纷世界

## South across 鸿福路

[Clifford School](https://cliffordschool.org/about-us/our-campus/) publishes a [view north across the playing field](https://cliffordschool.org/wp-content/uploads/2023/05/campus-soccer-field-clifford-international-school-guangzhou-panyu-china-scaled.jpg). At the far goal, white diagonal beams support a pale canopy with a raised central strip. The school end has a glazed vertical enclosure. No large lettering is visible on the span. A cluster of curved orange shapes rises above the brick frontage behind it. The model interprets them as a prawn relief and leaves out the unreadable text below. The photograph has a May 2023 upload path and no confirmed capture date.

[Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) shows the roof turning east at the edge of the playing field. The model follows that footprint with two stair flights doubling back under the roof and a narrow upper gallery to the glass enclosure. The shape and location of the roof constrain the space available. The stairs and lift doors are inferred.

## East to the clubhouse

The [municipal environmental report, printed page 98, figure 3](https://sthjj.gz.gov.cn/attachment/7/7759/7759625/10033382.pdf#page=111) shows an east–west link about a sixth of the way down the mall’s east side. The [Panyu District shopping guide](https://www.panyu.gov.cn/ztzx/fzqx/129q/content/post_9801441.html) includes a [panorama](https://www.panyu.gov.cn/img/1/1224/1224700/9801441.jpg). At its far left, paired pale diagonals sit between a panelled deck edge and a rose-coloured upper beam. Part of the multicoloured roof sign is visible.

A [Guangzhou Daily photograph published on 12 November 2024](https://huacheng.gz-cmc.com/pages/2024/11/12/SF12907391e854b2a3925c4b038070ee.html) looks south with the clubhouse clock on the left. It shows the complete CLIFFORD WONDERLAND sign, blue and gold leaves and three birds. The model uses individually drawn letters and a transparent light display on the north face. The display follows the street lighting control, fading out in daylight to show the open trusses. The rear lettering and the three flights of stairs by the clubhouse are estimates.

## Looking south down 福华路

The [night view](https://teozeng.dev/clifford-ride/#eastbridge) looks between the two palm rows. The aerial gives the span between the verges. The photograph shows the lane dividers, arrows and zebra. The [paving](../fuhua-paving.js) opens out to 16.9 m at the crossing and tapers back into the existing road at both ends. The division into two lanes on one side and three on the other, precise stripes and the [planting beds](../fuhua-verge.js) are estimates. The ride still follows the original mapped traffic paths, without simulating lane selection. Five parked vehicles move to the sides outside these paths.

The [lighting pass](../fuhua-light.js) adds amber street lighting and a blue wash beneath the sign. It uses a small shared texture fitted to the terrain elevation. It fades out in daylight. The light levels are artistic estimates from the photograph.

## Placement and checks

The [bridge builder](../wonderland-bridges.js) intersects the exterior building rings to place the landings. The east bridge runs 66 m at local Z −832 m, from the mall to building 923. The south bridge runs 39 m at X 353 m. Its covered return occupies approximately X 355–365 m and Z −587 to −582 m. The upper floors are scenery. The rider stays at street level.

The dimensions describe the game world. Terrain samples set the deck heights. Truss counts, support spacing, lamp patterns and stair details are approximate. In isolation the bridge builder clears 18 generated trees, shrubs and lamps around the entrances and spans. The source images are references only. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.

Run `node --test tests/wonderland-bridges.test.mjs tests/water-club.test.mjs`. These checks cover both wall joins, the trusses and steps, the ornament and sign artwork, lighting changes and the scenery list. Road samples below the decks give over 6 m of headroom at the clubhouse and over 5 m on 鸿福路. All eight collision rectangles for piers and stairs clear the mapped roads and buildings.
