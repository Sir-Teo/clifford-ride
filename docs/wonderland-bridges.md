# The pedestrian bridges at 祈福缤纷世界

## South across 鸿福路

[Clifford School](https://cliffordschool.org/about-us/our-campus/) publishes a [view north across the playing field](https://cliffordschool.org/wp-content/uploads/2023/05/campus-soccer-field-clifford-international-school-guangzhou-panyu-china-scaled.jpg). At the far goal, white diagonal beams support a pale canopy with a raised central strip. The school end has a glazed vertical enclosure. No large lettering is visible on the span. A cluster of curved orange shapes rises above the brick frontage behind it. The model interprets them as a prawn relief and leaves out the unreadable text below. The photograph has a May 2023 upload path and no confirmed capture date.

[Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) shows the roof turning east at the edge of the playing field. The model follows that footprint with two stair flights doubling back under the roof and a narrow upper gallery to the glass enclosure. The shape and location of the roof constrain the space available. The stairs and lift doors are inferred.

### Walking above Hongfu Road

Choose [祈福缤纷世界 · 鸿福路天桥](../index.html#hongfubridge) under 商场与广场. Walk toward the school wall, turn left and climb the two flights. Turn right onto the span. The doors at the shopping centre stay closed. Return by the same stairs. The stair arrangement, short paved link around the pier, glass lift enclosure and door positions are inferred from the footprint. The lift is scenery.

The [walking surface](../wonderland-bridges.js) uses the rise and run of the modelled stairs. Entry from the pavement activates the upper route. Traffic and walkers crossing the same coordinates at street level remain below it. The camera follows the slope and stays below the canopy. The drive control is unavailable on the footbridge.

At the school end, the kerb now stops at the last diagonal. It previously rose 8 cm across the upper turn, and the slab extended 16 cm over the first tread. The level gallery meets the finished deck. From the bridge, an ochre strip picks out the stair edge and a second pair of closed lift doors faces the gallery. The photograph only resolves the exterior enclosure. The strip, upper doors and call button are inferred. The change adds three boxes overall after shortening the panel row, or 36 triangles using existing materials.

The [round trip](../tests/wonderland-bridge-walk.cjs) covered 121.38 m in 492 movement steps on both full Chromium and touch WebKit. The maximum height change was 15.60 cm. In the standalone build both profiles also returned from aerial view over the traffic lanes on each leg with the walker still at the 32.17 m deck elevation. The [geometry checks](../tests/wonderland-bridges.test.mjs) cover both rails, the central divider, tower stop, crown of the stair, door clearance and street-level separation.

## East to the clubhouse

The [municipal environmental report, printed page 98, figure 3](https://sthjj.gz.gov.cn/attachment/7/7759/7759625/10033382.pdf#page=111) shows an east–west link about a sixth of the way down the mall’s east side. The [Panyu District shopping guide](https://www.panyu.gov.cn/ztzx/fzqx/129q/content/post_9801441.html) includes a [panorama](https://www.panyu.gov.cn/img/1/1224/1224700/9801441.jpg). At its far left, paired pale diagonals sit between a panelled deck edge and a rose-coloured upper beam. Part of the multicoloured roof sign is visible.

A [Guangzhou Daily photograph published on 12 November 2024](https://huacheng.gz-cmc.com/pages/2024/11/12/SF12907391e854b2a3925c4b038070ee.html) looks south with the clubhouse clock on the left. It shows the complete CLIFFORD WONDERLAND sign, blue and gold leaves and three birds. The model uses individually drawn letters and a transparent light display on the north face. The display follows the street lighting control, fading out in daylight to show the open trusses. The rear lettering is estimated.

### From the bridge to the clock

On 4 November 2019 three adjacent Baidu views recorded the [underside and black and yellow island](https://map.baidu.com/@12617204.43,2612275.82,19z#panoid=09004800121911041653279188V&panotype=street&heading=90), [B1 doorway and two granite balls](https://map.baidu.com/@12617204.44,2612264.43,19z#panoid=09004800121911041653250488V&panotype=street&heading=90) and [waiting shelter between palms](https://map.baidu.com/@12617204.45,2612255.65,19z#panoid=09004800121911041653238448V&panotype=street&heading=90). The [26 January 2021 view across the lanes](https://map.baidu.com/@12617190.89,2612268.79,19z#panoid=09004800122101261339069005A&panotype=street&heading=90) still shows an uninterrupted pavement along the bridge. This rules out the previously inferred outdoor stairs. The truss now reaches the wall on both sides. The separate return by the school is unchanged.

[Look east from the lane](../index.html#survey/617.58/-830.4/112/6/64/2.25). The [new walk](../club-bridge-walk.js) joins the granite bands of the [clock entrance](water-club.md) on three edges. The photographed paving replaces three generated bays. The compact wall uses the full model’s 19 bays and leaves the same two openings for the bridge and the clock. The 36-sided clock rim keeps the compact entrance and glazing together under 5,000 triangles.

The links use Baidu projected coordinates. The 2019 camera sequence converts to about X 617, Z −852 to −833 in the local frame. Those are camera positions. For the objects across the lane, the mapped bridge centre at Z −832 and the existing clock at −808.7 constrain their relative order. Exact distances, single bench, planter dimensions, coloured poster designs and door graphics are estimates. The lobby beyond the doors, route to B1 and public access to the upper bridge remain unverified. The temporary advertising board is omitted.

## Looking south down 福华路

The [night view](https://teozeng.dev/clifford-ride/#eastbridge) looks between the two palm rows. The aerial gives the span between the verges. The photograph shows the lane dividers, arrows and zebra. The [paving](../fuhua-paving.js) opens out to 16.9 m at the crossing and tapers back into the existing road at both ends. The division into two lanes on one side and three on the other, precise stripes and the [planting beds](../fuhua-verge.js) are estimates. The ride still follows the original mapped traffic paths, without simulating lane selection. Five parked vehicles move to the sides outside these paths.

The [lighting pass](../fuhua-light.js) adds amber street lighting and a blue wash beneath the sign. It uses a small shared texture fitted to the terrain elevation. It fades out in daylight. The light levels are artistic estimates from the photograph.

## Placement and checks

The [bridge builder](../wonderland-bridges.js) intersects the exterior building rings to place the landings. The east bridge runs 66 m at local Z −832 m, from the mall to building 923. The south bridge runs 39 m at X 353 m. Its covered return occupies approximately X 355–365 m and Z −587 to −582 m. The upper floors are scenery. The rider stays at street level.

The dimensions describe the game world. Terrain samples set the deck heights. Truss counts, support spacing, lamp patterns and stair details are approximate. In isolation the bridge builder clears 18 generated trees, shrubs and lamps around the entrances and spans. The source images are references only. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.

Run `node --test tests/wonderland-bridges.test.mjs tests/water-club.test.mjs tests/club-bridge-walk.test.mjs`. These checks cover both wall joins, the trusses and steps, the ornament and sign artwork, lighting changes and the scenery list. Road samples below the decks give over 6 m of headroom at the clubhouse and over 5 m on 鸿福路. All seven collision rectangles for piers and stairs clear the mapped roads and buildings.

With Playwright and a local server, run `RIDE_URL=http://127.0.0.1:8794/ node tests/estate-club.cjs` and repeat with `WEBKIT=1`. Both profiles walked 94.59 m around the island, down both sides of the shelter and onto the clock landing, with less than 3 cm of vertical movement per tick.

## School pavement on the street map

The southern footway now connects the northern 学院路 zebra to the 福荫路 zebra. The line turns along the road edge around the [corner kiosk](college-verges.md), passes the tiled field screen and follows the eleven short stripes across the [private drive](school-garage.md). The clearances are estimates from the game. The [Bus 1 return at 06:14](https://www.bilibili.com/video/BV19h4y1D7Ha/?t=374) locates the bridge beyond the kiosk. The [flyover at 02:56–03:00](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=176) shows the bend of the track and the adjoining road. The [sports day frames around 01:09](https://www.bilibili.com/video/BV1CJ41127ms/?t=69) and [school publications](wechat-sources.md) provide field context only.

Tap either flight or the glazed shaft to start west of the pier. The 2D line ends at the lower approach. Continue in 3D to climb the two flights above the road. The [browser check](../tests/hongfu-bridge-map.cjs) enters from the map, rises onto the deck and walks back to the starting pavement.
