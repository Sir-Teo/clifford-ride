# Clifford School athletics deck and garage

The school’s northern running track stands above an underground garage. The [20 May 2019 南方都市报 report, hosted by 羊城派](https://ycpai.ycwb.com/ycppad/content/2019-05/20/content_405770.html) describes four underground parking levels and one above-ground level. It quotes the posted approval for 2,598 motor vehicle spaces. Its [construction photograph](https://ycpai.ycwb.com/ycppad/pic/2019-05/20/67b14366-0952-4ff6-8f07-7c4ccd3b51ff.jpg.2) shows long ventilation openings, horizontal grilles, pale tiled framing and projecting piers. The [municipal environmental assessment, PDF page 111](https://sthjj.gz.gov.cn/attachment/7/7759/7759625/10033382.pdf#page=111) places the track directly across 学院路 from 绿怡花园, south of 鸿福路.

The ride keeps the existing track footprint. [The garage model](../school-garage.js) sets the playing surface approximately 4.7 m above the carriageway at the western frontage. The running lanes, striped pitch, goals, bleachers, scoreboard and floodlights share this level. The school side of the deck has pale soffits, dark retaining walls, blade grilles and two covered vehicle openings. Nearby trees and shrubs are retained outside the footprint and driveways.

The deck height, absolute positions and widths of the openings, scoreboard proportions, colours, signage, columns and railings are visual estimates informed by street photographs. No surveyed garage plan was available. The visible ramps crest under the canopies and lead to barrier arms. Underground floors and vehicle circulation are outside the playable area.

## Cross-checking access on 学院路

Baidu Maps distinguishes a [two-way opening](https://map.baidu.com/mobile/webapp/place/detail/qt=ninf&uid=4555ed4bbad1b07cbb17e70f/) at the [west gate](https://map.baidu.com/mobile/webapp/place/detail/qt=ninf&uid=c61fb210d034c74114c8f619/) and a separate [outbound opening](https://map.baidu.com/mobile/webapp/place/detail/qt=ninf&uid=7218dda2dcff8008d92f2832/) approximately 104 m to the north. This is the difference between the two public map markers, adjusted for projection scale at the local latitude. The model splits the former single opening accordingly. The [estate east gate](https://map.baidu.com/mobile/webapp/place/detail/qt=ninf&uid=7ea7576110a0a0a5220262fb/) is roughly 34 m farther south than the two-way opening. We use the mapped connection to 学院路 near 十六街 as a tentative anchor for that gate. Shifting this anchor moves both openings.

[Gaode Maps](https://www.amap.com/place/B00140UFWL) lists the school at 祈福新村学院路1号. [Baidu’s street map](https://map.baidu.com/@12616811.20,2611933.44,19z) centres on the northern exit. These are public place markers. They do not establish the position of any individual residence. No Baidu panoramas or tiles are included.

Run `node --test tests/school-garage.test.mjs` to check the deck clearance, ramp surface, collision boundary, bilingual signs and plant filter.

## Northern exit and railings

The [southbound Baidu view](https://map.baidu.com/@12616811.2,2611933.44,19z#panoid=09004800122212280820411236P&panotype=street&heading=178.54&pitch=0&l=19&tn=B_NORMAL_MAP) shows a pale pedestrian railing along the school kerb, with a break for vehicles before the cross-road canopy. The balcony reference shows a pale metal fascia, dark lane indicators, square supports and a small camera below the canopy edge. The two runs of railing in the model leave the exit open and approximately 1.6 m of pavement behind them. Their ends, picket spacing and the reader assemblies are estimated.

The bike and ramp use the same paving triangles. Each ramp crosses the pavement, rises beneath the roof and falls away behind a barrier. The lower north approach has a suspended sign. Both southern signs sit on the fascia to provide clearance above the uphill approach. The slopes and sign positions are reconstruction choices.

### Flag and light strip

A red flag stands on its own staff above the booth in the 2022 street views (09004800122212280820519846P and 09004800122212280820411236P). A strip of red characters along the lip of the canopy was filmed in 2017. Its text cannot be read, so the wording in the game is invented. Both heights are estimates.

### Walking past the islands

From the [two-way garage approach](../index.html#campus/garage), change sides on the pavement before entering either lane. The raised strip between the lanes stands about 38 cm above the ramp at x = 251.18 m. Previously the walker could pass straight through it between the two square piers. Both edges of all five strips now block that shortcut up to the barriers. The [garage tests](../tests/school-garage.test.mjs) follow the yellow edges and check that the three lane centres remain open.

The [construction photo](https://ycpai.ycwb.com/ycppad/pic/2019-05/20/67b14366-0952-4ff6-8f07-7c4ccd3b51ff.jpg.2) shows the piers and vents. The [aerial sequence at 01:14.7–01:16.2](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=75) places the field across from the villas. The [sports day frames at 01:09.1–01:09.7](https://www.bilibili.com/video/BV1CJ41127ms/?t=69) show the track above. Neither film nor the [school event references](wechat-sources.md#division-and-event-searches) resolve the lane dividers below. Their 52 cm width, colour and height follow the existing model and remain estimates.

Painting the thirty red stripes on the road-facing sides of the barrier arms saves 300 triangles. Ten short collision segments follow the islands without adding textures or changing the ramp surface.

## Vehicle entrance opposite 十八街

The [southbound approach](https://map.baidu.com/@12616811.2,2611933.44,19z#panoid=09004800122212280820411236P&panotype=street&heading=178.54&pitch=0&l=19&tn=B_NORMAL_MAP) shows the school deck on the left and a clipped hedge on the right. A red panel spans the western part of an open-sided entrance with raised white beams. A second [view from beneath the roof](https://map.baidu.com/@12616811.2,2611933.44,19z#panoid=09004800011705030929446799B&panotype=street&heading=177.19&pitch=0&l=19&tn=B_NORMAL_MAP) shows a light tiled booth, glossy soffit panels, square light grilles and barrier arms. The [reverse view across the fence](https://map.baidu.com/@12616811.2,2611933.44,19z#panoid=09004800011705030929446799B&panotype=street&heading=275&pitch=0&l=19&tn=B_NORMAL_MAP) aligns this opening with the east end of 十八街. The [aerial preview at 01:15](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=75) and overhead imagery give a second check on its position. The views show different dates and finishes.

[The model](../school-garage.js) spans about 21.5 by 6.3 m. Its narrow central island separates the southbound and northbound lanes. The arms stay raised so bikes can pass. The clearance, island width, materials and colours are estimates. The ride keeps both pavements open, with the first pair of supports just inside the boundary on the street side of the fence. [The tests](../tests/school-canopy.test.mjs) sweep the bike and bus paths under the roof and check map starts near the island.

### Ceiling above the southbound lane

[Look up beside the booth](../index.html#survey/237.68/-524.73/158/40/75/1.7). In the [2022 flyover at 01:15](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=75), follow the pale roof and red panel through 01:16 and 01:18 beside the scoreboard and track. The [公众号 · 祈福新邨 Open Day map](https://q4.itc.cn/images01/20250304/41814bdaf0394439bb3c6cb609a79ae2.jpeg) places Gate 5 beside the sports building farther south. Its gate photos describe a different entrance.

The adjacent [left](https://mapsv0.bdimg.com/?qt=pdata&pos=2_12&z=5&sid=09004800011705030929446799B&from=PC) and [right](https://mapsv0.bdimg.com/?qt=pdata&pos=2_13&z=5&sid=09004800011705030929446799B&from=PC) tiles in the May 2017 panorama show a heavier centre joint and fine louvres across broader rows of reflectors. A [second light](https://mapsv0.bdimg.com/?qt=pdata&pos=3_14&z=5&sid=09004800011705030929446799B&from=PC) repeats the pattern. The three rows, eight divisions, panel spacing and joint widths are estimates.

Twenty continuous bays and five transverse joints replace 120 ceiling panels. Including the revised grilles, both browsers drew 1,236 fewer triangles. Draw calls stayed at 180 in touch WebKit and 368 in desktop Chromium. The module grew by 77 bytes gzip. The walker covered 40.7 m through both lanes around the island in each browser with no WebGL errors.

### The southbound ticket window

Approach the gate on [学院路](https://teozeng.dev/clifford-ride/#xueyuan) with the garage on your left. The [28 December 2022 view towards 十八街](https://map.baidu.com/@12616786.34,2611934.24,19z#panoid=09004800122212280820449686P&panotype=street&heading=178&pitch=-4&l=19&tn=B_NORMAL_MAP) shows a straight white arrow, raised white roof frames with sloping members and lettering on the red banner. [One position closer to the island](https://map.baidu.com/@12616789.74,2611930.48,19z#panoid=09004800122212280820464996P&panotype=street&heading=169&pitch=-1&l=19&tn=B_NORMAL_MAP), a narrow evergreen rises behind the black and yellow kerb. [Turning towards the exit](https://map.baidu.com/@12616789.74,2611930.48,19z#panoid=09004800122212280820464996P&panotype=street&heading=65&pitch=0&l=19&tn=B_NORMAL_MAP) reveals paired circular red signs above the railing.

The older [3 May 2017 view beside the booth](https://map.baidu.com/@12616787.08,2611921.09,19z#panoid=09004800011705030929446799B&panotype=street&heading=121&pitch=-5&l=19&tn=B_NORMAL_MAP) gives the clearest view of the ticket window. Look left as you pass for the blue P board, red square on the glass, yellow notice, documents on the ledge and dark bin. The gate arms remain raised and the island is narrower than it appears in the panorama to leave room for both buses.

The [booth artwork](../xueyuan-booth.js) combines the two dates. It uses new drawings and a painted reflection of the opposite verge. The entrance banner reads 祈福新邨 and 学院路 in place of a changing advertisement. The crossed P symbols, parking notice headings, tree size and exact dimensions are interpretations. These signs do not establish current access rules or charges. [The approach arrow](../xueyuan-crossing.js) follows the road geometry and leaves the flat ride unchanged.

Run `node --test tests/school-canopy.test.mjs tests/school-garage.test.mjs tests/xueyuan-crossing.test.mjs tests/xueyuan.test.mjs` to check the window details, lane markings, bus paths and island clearance.

## Gymnasium facing the track

The north elevation of the existing four-storey gymnasium (footprint 5773) follows the field photographs. Nine glazed bays sit between projecting pale pilasters. Recessed spandrel panels separate the blue-green windows on successive floors. A stepped cornice shelters the bilingual gym sign, with paired louvred service flues above. The depth of the reveals, mullion spacing and flue dimensions are estimates. The original footprint, roof vault and neighbouring teaching block remain in place.

## Southern school wing and C区

[The campus layout](../campus-layout.js) follows a visual comparison with [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) at zoom 17. This baseline wraps the southwest wing (766) around two small courts. The [detailed campus](academy.md) narrows both openings and adds a longer garden between them. The original map supplies the outer edges and floor count. Each court has a 20 cm seam to the west wall so the roof, walls and collision geometry can use one polygon. Twelve existing trees and shrubs move clear of the gym apron, covered court and theatre entrance.

East of the school, all 640 C区 terrace plots line up with the sixteen paired rows visible from above. A continuous reddish roof band runs across the north pair and continues down the eastern group for another four pairs. The model uses tiled roofs on those 112 homes and flat roofs elsewhere, changing 84 of the previous roof choices. Individual finishes, roof slopes, plant positions and courtyard dimensions are estimates. The map export stays unchanged and the ride contains no aerial tiles.

Run `node --test tests/campus-layout.test.mjs` to check the open courts, terrace lots and vegetation clearances.

## South through the booth

[Ride 学院路 for 140 m](https://teozeng.dev/clifford-ride/#xueyuan). Look right just before the traffic island to see the opening towards 十八街. Follow the west side of the island past the parked rows. The bike turns its view left towards the southern garage ramp as it stops.

The [west-facing street view](https://map.baidu.com/@12616811.2,2611933.44,19z#panoid=09004800011705030929446799B&panotype=street&heading=275&pitch=0&l=19&tn=B_NORMAL_MAP) shows a short wire panel beside the iron fence and pairs of yellow and black guards at the canopy supports. The [south-facing view](https://map.baidu.com/@12616811.2,2611933.44,19z#panoid=09004800011705030929446799B&panotype=street&heading=177.19&pitch=0&l=19&tn=B_NORMAL_MAP) shows a clipped hedge on the right and cars along both kerbs beyond the canopy. The [later approach](https://map.baidu.com/@12616811.2,2611933.44,19z#panoid=09004800122212280820411236P&panotype=street&heading=178.54&pitch=0&l=19&tn=B_NORMAL_MAP) also shows the hedge on the western verge.

The [street model](../xueyuan-ride.js) fits eight cars along the west kerb and seven along the east. Their count, colours and individual positions illustrate the scene. The angle on the school side is uncertain. Both rows follow the kerbs of the 11 m carriageway to preserve the footways, bus clearance and ramp access. The verge follows the existing planting strip with a gap opposite the villa lane. Its southern extent is estimated. [Column guards and wirework](../canopy-ends.js) use the apparent width of a canopy support as a scale reference. The [three private vehicles](garden-lane.md) retain their separate angles and positions west of the fence.

## The crossing at 鸿福路

[Ride north on 学院路](https://teozeng.dev/clifford-ride/#xueyuannorth) towards the zebra. Keep the line of striped cones on your left. The front tyre rolls up the yellow triangles just before the crossing, then the rear follows. [Ride south](https://teozeng.dev/clifford-ride/#xueyuan) to pass the same divider on the flat side and look left at the long openings under the playing field.

In the 28 December 2022 Baidu panoramas, [the view towards the crossing](https://map.baidu.com/@12616811.2,2611933.44,19z#panoid=09004800122212280820370606P&panotype=street&heading=358&pitch=0&l=19&tn=B_NORMAL_MAP) shows the yellow teeth, a double yellow line, striped cones and a sagging cord. [Looking back from farther south](https://map.baidu.com/@12616811.2,2611933.44,19z#panoid=09004800122212280820411236P&panotype=street&heading=358&pitch=0&l=19&tn=B_NORMAL_MAP) helps place the end of the line. [The next view near the exit](https://map.baidu.com/@12616811.2,2611933.44,19z#panoid=09004800122212280820449686P&panotype=street&heading=178&pitch=0&l=19&tn=B_NORMAL_MAP) shows an open turning area before the canopy. The [2019 construction photo](https://ycpai.ycwb.com/ycppad/pic/2019-05/20/67b14366-0952-4ff6-8f07-7c4ccd3b51ff.jpg.2) shows pairs of slender projecting ribs between successive ventilation grilles. The [Bilibili aerial previews around 01:15](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=75) and [02:40](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=160) put the track beside the villa strip and show the tree cover along the street.

The paint and cord end before the garage. The model places seven cones 5 m apart and gives the northbound table a 4.30 m span, 1.88 m length and 5 cm rise. The lane coverage, exact spacing, number of cones, rib depths and present-day condition are uncertain. The opposite lane stays flat. The divider has a collision boundary, and starting on it from the map puts the rider in the right-hand lane. Neither the map export nor the position of the crossing has changed.

Run `node --test tests/school-approach.test.mjs tests/speed-humps.test.mjs tests/school-garage.test.mjs` to check the road heights, contact timing, clearances and driveway openings.

### Details at the first cone

Baidu’s [28 December 2022 view from the zebra](https://map.baidu.com/@12616783,2611978,19z#panoid=09004800122212280820345916P&panotype=street&heading=117&pitch=-16&l=19&tn=B_NORMAL_MAP) shows a straight and left arrow behind a white bar, a broken lane edge, a portable sign, diagonal bands on square tapers and a rounded white planter. The [view back along the divider](https://map.baidu.com/@12616784,2611970,19z#panoid=09004800122212280820370606P&panotype=street&heading=7&pitch=-10&l=19&tn=B_NORMAL_MAP) shows the blank reverse of the sign and helps locate the arrow between the first two cones. Turn [towards 绿怡花园](https://map.baidu.com/@12616783,2611978,19z#panoid=09004800122212280820345916P&panotype=street&heading=266&pitch=0&l=19&tn=B_NORMAL_MAP) for the dark framed panel beside the crossing.

[The crossing](../xueyuan-crossing.js) uses the same road triangles as the cones. The frame stands on the centre lines. On the school side, [the planter](../xueyuan-planter.js) follows the grade around an existing tree and leaves the 2.1 m pavements open. The opposite panel uses a newly drawn skyline, woodland and place names. The advertisement, portable sign, dimensions and precise offsets are interpretations. Both quality settings use these details. The game includes no street photographs.

Run `node --test tests/xueyuan-crossing.test.mjs tests/xueyuan-planter.test.mjs` to check paint clearance, sign locations and the planter corners.

## The wall and private entrance on 鸿福路

Look south from the eastbound lane opposite 祈福缤纷世界. Baidu's [23 November 2021 panorama](https://map.baidu.com/@12616866.86,2611994.68,19z#panoid=09004800122111231502121005A&panotype=street&heading=175&pitch=0&l=19&tn=B_NORMAL_MAP) shows small pale tiles, projecting pairs of ribs, dark grilles and palms above the field wall. The [view near the bridge](https://map.baidu.com/@12616913.81,2611995.1,19z#panoid=09004800122101261349355045A&panotype=street&heading=212&pitch=0&l=19&tn=B_NORMAL_MAP) continues the wall towards the screened courts. [The model](../school-hongfu.js) fits 22 bays to the existing raised field and court edges. The dimensions, grille spacing, rail profiles and palm heights are estimates. At 学院路 the wall and the deck above it turn in a long curve, fitted to [December 2022 pictures](street-view-hongfu.md). The real curve runs four to five metres farther east than the model, which keeps to the deck behind it.

Just beyond the courts, the [4 November 2019 panorama](https://map.baidu.com/@12616964.33,2611992.04,19z#panoid=09004800121911041000018378V&panotype=street&heading=165&pitch=-7&l=19&tn=B_NORMAL_MAP) shows a zebra across the driveway, paired barrier islands, reader cabinets, yellow bands on the centre bollards and a dark P sign beside the entrance. The [28 December 2022 reverse view](https://map.baidu.com/@12616975.65,2611996.36,19z#panoid=09004800122212280903488786P&panotype=street&heading=219&pitch=0&l=19&tn=B_NORMAL_MAP) helps place the sign and the end of the wall. This private opening faces the road from the south side. The tunnel occupies the median. Neither the destination of the driveway beyond the barriers nor the present access rules are established by the pictures. The ride models only the visible approach, with both arms closed. The letter, pictogram and chevrons are redrawn.

The lanes past the barriers continue [under the east edge of the deck](school-back-north.md), which stands open to 福荫路.

Run `node --test tests/school-hongfu.test.mjs` to check the deck edge, the driveway's joint with the street, pavement clearance and barrier collisions.

## Keeping the right floor at the west stands

Open [the track view](../index.html#survey/262.7/-462/270/-2/60/6.4), choose **Walk** and continue west to the stands. Switch to the aerial view and back without panning. The walker stays on the seating deck. A walker in the garage below stays beside the driving lane. Only the lower level offers the driving control here. A walking link on the northern railing now steps in towards the track.

The [sports day footage around 01:09](https://www.bilibili.com/video/BV1CJ41127ms/?t=69), [track notes](school-track-paint.md) and [school publications](wechat-sources.md) inform the scene. The running lanes, pitch and light masts establish the field side. The exact floor heights and collision boundaries are game estimates. The [two-level check](../tests/survey-walk.cjs) walks from the track to the stands and independently stages the garage return.

### 福 on the sliding pane

[Face the ticket ledge](../index.html#survey/237.82/-523.42/90/-1/46/1.75). Follow the [west wall of the booth](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800011705030929446799B&from=PC) into the [ticket window close-up](https://mapsv0.bdimg.com/?qt=pdata&pos=4_10&z=5&sid=09004800011705030929446799B&from=PC) from 3 May 2017. The gold 福 sits upright on a red diamond. The blue parking board has two pale square marks below the large P. The game draws plain squares and short rules because their contents are unclear. The dark backing and print dimensions are estimates.

The [December 2022 reverse angle](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=4&sid=09004800122212280820464996P&from=PC) confirms the planted island. The [bus film](road-backgrounds.md) stays on 鸿福路 and the [school programme and event references](wechat-sources.md#division-and-event-searches) give no later close-up of the window. The 2017 marks describe a past scene.

The window uses its existing 1024 × 256 texture. Flat ink replaces ten boxes on the adjoining exit discs, saving 100 triangles in the model. The linked view drew 120 fewer triangles in both profiles, with 602 draw calls in full Chromium and 221 in compact WebKit. The minified module grew 136 bytes under gzip with esbuild 0.28.2. A 36 m return walk along the booth at x = 237.82 completed in 142 steps in both profiles.
