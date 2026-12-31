# 福荫路 · The C区 gables and the 翠湖居 bus stop

[Look north past the shelters](../index.html#survey/415.9/260/312/-2/55/1.75), [stand opposite the bins](../index.html#survey/416.3/250/275/-1/62/1.75) or [look up under the window hoods](../index.html#survey/414.7/-161/113/18/68/1.75). The [southbound approach](../index.html#survey/416.3/226/200/-3/62/1.75) shows the three noticeboards.

## Street views from 2 May 2017

* [Looking towards 福华二十三街](https://map.baidu.com/@12616986.16,2611074.96,19z#panoid=09004800121705021607503859B&panotype=street&heading=305&pitch=0&l=19&tn=B_NORMAL_MAP), the near kerb turns past black railings into a row of red hip roofs. A bus hides the far end. The [next panorama](https://map.baidu.com/@12616986.16,2611084.06,19z#panoid=09004800121705021607522159B&panotype=street&heading=283&pitch=0&l=19&tn=B_NORMAL_MAP) resolves the three bins, white tiled piers, square seats and projecting lips. [Farther north](https://map.baidu.com/@12616986.15,2611103.78,19z#panoid=09004800121705021607557219B&panotype=street&heading=267&pitch=0&l=19&tn=B_NORMAL_MAP) three glazed noticeboards rise above the low planting next to a gap in the trees.
* [The corner beside Ninth Street](https://map.baidu.com/@12616983.3,2611667.41,19z#panoid=09004800121705021609437439B&panotype=street&heading=66&pitch=4&l=19&tn=B_NORMAL_MAP) shows compressor boxes fixed above the little windows. [The next clear end wall](https://map.baidu.com/@12616984.21,2611570.42,19z#panoid=09004800121705021609264409B&panotype=street&heading=105&pitch=10&l=19&tn=B_NORMAL_MAP) shows short projecting hoods, pipe turns, white tiles and a clipped green strip along the building base. [Beside the school gate](https://map.baidu.com/@12616984.22,2611524.11,19z#panoid=09004800121705021609194969B&panotype=street&heading=90&pitch=12&l=19&tn=B_NORMAL_MAP), horizontal lines cross the wall between storeys. [South of 绿怡南路](https://map.baidu.com/@12616986.1,2611193.83,19z#panoid=09004800121705021608127029B&panotype=street&heading=104&pitch=0&l=19&tn=B_NORMAL_MAP), taller trees rise from the hedge. Across the road a second line of trees partly obscures the iron railing.

## Fit and limits

The [model](../fuyin-road.js) follows 42 end walls in 21 pairs from the northern two-storey terraces to the last pair by 二十五街. Each hood sits over the existing window. The separate drainpipes remain at the corners. The 57 condenser locations and the sizes and spacing of the 85 added trees are estimates. The camera coverage does not establish the fittings at every address.

Five 2.73 m roof sections occupy the west verge north of 二十三街. Their number and spacing are estimates where the bus obscures the roof. The fascia stays level, while the bench seats follow the slope separately. The papers on the boards and small markings on the bins are illustrative. The game retains the traffic and parking around the bus stop. The bus in the photographs provided a scale reference. The historical views do not establish current stops or services.

The [shop near Nineteenth Street](https://map.baidu.com/@12616985.21,2611282.06,19z#panoid=09004800121705021608407789B&panotype=street&heading=275&pitch=0&l=19&tn=B_NORMAL_MAP) is a separate site. This panorama shows a low white fascia, deep green awning and marked parking bays on the west side just north of the intersection. See the [shop reconstruction](fuyin-mart.md) for the two tenants and entrance details. The gated drive opposite the school remains approximate.

Run `node --test tests/fuyin-road.test.mjs tests/cqu-avenue.test.mjs`. The tests sample both sides of the road, including the distance to crossing streets, existing trunks and the entrance paths of 翠湖居. Rider-height checks used both graphics modes, looking north and south at the stop and east at the gables.

## Six raised crossings on 福荫路

The 98 Baidu panoramas from 2 May 2017 cover the street from the northern terraces to the lake. Four controls have diagonal yellow bands. Two farther south have paired rows of yellow triangles pointing away from a central crest. Parked vehicles hide some of the road, especially near the school, so this list covers only the six clear locations. The coordinates are model positions in metres, with z increasing southwards.

| Baidu views | Visible details | Game crest (x, z) |
| --- | --- | --- |
| [Northern end](https://map.baidu.com/@12616980.56,2611959.77,19z#panoid=09004800121705021611042319B&panotype=street&heading=0&pitch=-22&l=19&tn=B_NORMAL_MAP) | A striped band runs from the trees to the rear of a white car. | 413.63, −564.19 |
| [Looking south](https://map.baidu.com/@12616982.36,2611793.56,19z#panoid=09004800121705021610363409B&panotype=street&heading=180&pitch=-17&l=19&tn=B_NORMAL_MAP) and [back north](https://map.baidu.com/@12616982.37,2611779.42,19z#panoid=09004800121705021610337079B&panotype=street&heading=0&pitch=-22&l=19&tn=B_NORMAL_MAP) | The centre has faded. The stripes are clearest by the angled bays on the west side. | 414.16, −399.20 |
| [Past the school entrance](https://map.baidu.com/@12616984.23,2611506.99,19z#panoid=09004800121705021609168219B&panotype=street&heading=180&pitch=-17&l=19&tn=B_NORMAL_MAP) and [above the strip](https://map.baidu.com/@12616984.23,2611496.59,19z#panoid=09004800121705021609151009B&panotype=street&heading=296&pitch=-38&l=19&tn=B_NORMAL_MAP) | The striped band sits south of the white pedestrian crossing and the yellow hatched apron. | 415.09, −129.20 |
| [South past the shop](https://map.baidu.com/@12616985.21,2611282.06,19z#panoid=09004800121705021608407789B&panotype=street&heading=180&pitch=-21&l=19&tn=B_NORMAL_MAP) and [between the bays](https://map.baidu.com/@12616985.21,2611274.02,19z#panoid=09004800121705021608386879B&panotype=street&heading=280&pitch=-31&l=19&tn=B_NORMAL_MAP) | The yellow bands continue between parked cars towards the blind shop wall. | 415.73, 71.80 |
| [South of 绿怡南路](https://map.baidu.com/@12616985.23,2611244.5,19z#panoid=09004800121705021608227999B&panotype=street&heading=214&pitch=-35&l=19&tn=B_NORMAL_MAP) and [looking north](https://map.baidu.com/@12616985.23,2611235.29,19z#panoid=09004800121705021608196889B&panotype=street&heading=0&pitch=-19&l=19&tn=B_NORMAL_MAP) | The triangles span the street just beyond the corner. | 415.86, 101.80 |
| [Beyond the bus stop](https://map.baidu.com/@12616985.32,2611063.88,19z#panoid=09004800121705021607477649B&panotype=street&heading=180&pitch=-17&l=19&tn=B_NORMAL_MAP) and [back towards the shelters](https://map.baidu.com/@12616986.18,2611044.15,19z#panoid=09004800121705021607421739B&panotype=street&heading=0&pitch=-17&l=19&tn=B_NORMAL_MAP) | A second pair of rows crosses the shaded lane beside a black and yellow bollard. | 416.46, 281.80 |

The [station list](../luyi-tables.js) places each crest in a clear 3 m road section, between centre dashes and away from side streets. This shifts placements by a few metres. One car moves 6.2 m north along the same kerb at the second strip. The [shop strip](../index.html#survey/415.7/79/343/-13/65/1.75) stops at the gutter because the game has a raised kerb in front of the parking bays. Compare the [opposite approach](../index.html#survey/415.8/110/0/-13/62/1.75).

The short 35 cm rubber profile with 38 alternating sections and the broader 1.88 m table with 12 pairs of teeth use the game's existing estimates. Material, repeat counts and the shared 5 cm rise cannot be measured reliably from the images. Run `node --test tests/speed-humps.test.mjs` to check road height in both modes, parking clearance, and front and rear wheel contact in both lanes. Chrome checks covered each approach at rider height in full and compact graphics.

## Terminal sign and the two avenues

On the 2 May 2017 traverse, the [20 sign at the corner](https://mapsv0.bdimg.com/?qt=pdata&pos=4_5&z=5&sid=09004800121705021607503859B&from=PC) leads around to a [two-post board and red fitting](https://mapsv0.bdimg.com/?qt=pdata&pos=4_6&z=5&sid=09004800121705021607503859B&from=PC). The white text on blue reads 巴士总站 above 禁止停车. [The next panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800121705021607503859B&from=PC) shows the setback and railings. This camera at Baidu Mercator (12616986.16, 2611074.96) fits near (416, 258) using the [western registration](estate-west.md). In the [street view in the game](../index.html#survey/416/255/230/-8/72/1.7), the sign faces the road from the grass south of the path. Its size, angle, setback and interpretation of the partly obscured red object as a hydrant are estimates. The lettering describes the historical scene. No operating bus route is inferred.

The [walk](../tests/cqu-avenues.cjs) runs north on 福荫路 from the southern approach past the stop and shops. It crosses at Sixth, returns along the opposite pavement, follows 绿怡南路 east, then goes north and back south on 福华路. Both browsers preserved the same walker over 2,636.25 m with a maximum step of 12.96 cm. The pedestrian lines follow the pavement except at the projecting parking bays by the shop, where they briefly follow the carriageway edge. They do not imply a surveyed or protected pedestrian path. The alignments and tapers come from clearance checks against the game models. Traffic and arbitrary yielding manoeuvres can alter a walk.

The sign and hydrant view measured 869 to 870 draws in Chromium and 305 to 307 in compact WebKit. Visible geometry increased by 278 and 206 triangles respectively in those captures. There is no new image download.

## Three noticeboards above the hedge

[Face west at the boards](../index.html#survey/414.3/231.9/270/-6/45/1.71) north of the shelters. The 2 May 2017 [left tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800121705021607557219B&from=PC) shows pale paper on the partly obscured southern board and a purple poster on the middle board. Follow it into the [right tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021607557219B&from=PC) for overlapping green posters and the short row of pale sheets below. The northern board has a strip of green under longer pale notices. In the [next view south](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021607522159B&from=PC) the bus blocks the line of sight past the seats. Colours, sheet sizes and simple rules suggesting print are estimates. No wording was legible.

The [geometry checks](../tests/fuyin-road.test.mjs) keep the paper inside the existing frames. Flat sheets and lines take 180 triangles in place of 1,536, using the existing smooth white material. The minified module grew by 141 bytes under gzip with esbuild 0.28.2. The 59.62 m pavement check passed the seats and boards in both directions on full Chromium and compact WebKit. Each took 246 steps with a maximum vertical change of 8 mm.

At the linked view, the smooth paper removes the plaster grid that showed through the drawings. Full Chromium went from 739 to 740 draw calls and compact WebKit from 308 to 307. These are whole-view measurements. The triangle saving above counts only the noticeboard paper and markings.

## Walking from the school corner to the lake

Search **福荫路 · 便利店** or **Fuyin Road · Convenience store**. The building marker stays at the roof centre. The walk starts facing west between the scooters at the [shop entrance](fuyin-mart.md). The [southern window bays](https://mapsv0.bdimg.com/?qt=pdata&pos=2_4&z=4&sid=09004800121705021608407789B&from=PC) and [view toward the mat](https://mapsv0.bdimg.com/?qt=pdata&pos=2_5&z=4&sid=09004800121705021608432519B&from=PC) show separate rows of vehicles. The south return meets the existing [school pavement on 绿怡南路](xueyuan-road.md#crossing-to-the-school-and-the-outside-of-gate-②) beside the hedge. The through walk turns east of the bins.

Search **翠湖居巴士站** or **Cuihu bus stop** to start beside the centre canopy. On foot the stop name appears below 福荫路 or Fuyin Road along all five bays. The extra 36 cm on the road side of the roof includes the outer edge of the walking strip. This is a gameplay allowance. Compare the [end of the planting](https://mapsv0.bdimg.com/?qt=pdata&pos=2_4&z=4&sid=09004800121705021607503859B&from=PC) and [shelter columns](https://mapsv0.bdimg.com/?qt=pdata&pos=2_5&z=4&sid=09004800121705021607503859B&from=PC). The five roof symbols follow the estimated spacing of the 3D shelters.

The [two pavement lines](../tools/pages/fuyin-walks.mjs) use the road survey and the existing C区 pedestrian turns. The walking strips define the selectable range of the player centre. They follow the available clearance in the game. They do not measure real pavement widths. Both ends cross on the existing zebras. The [packed map checks](../tests/academy-street-map.cjs) verify the switch to 3D and the [walking checks](../tests/campus-paths.cjs) cover both directions and sample the edges.

### South end of the 翠湖居 shelter

Compare the [blue bin and planting](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800121705021607522159B&from=PC) with the [adjacent bin pair and seat](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021607522159B&from=PC) in the May 2017 street view. The blue and charcoal bins stand in front of low planting. The red one sits farther back towards the fence, beside the first seat. The offsets and hedge depth are estimates. The [upper view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_9&z=5&sid=09004800121705021607522159B&from=PC) shows the pale fascia continuing beneath distinct tiled peaks. One continuous fascia runs below the five peaks. [View from the road](../index.html#survey/416.3/250/275/-1/62/1.75).

### Reading the stop on the map

[Zoom in on the stop](../index.html#explore/406/242/12). The five terracotta squares use the roof pitch from the street model. The two tones distinguish the four sloping faces and do not indicate material changes. The thin marks in the northern bed are the three noticeboards. The walking line runs along the road side of the columns. The small riding map reduces the entire shelter to one strip at the same position. Other bus shelters retain their own symbols.

### Landing on the pavement

On 福荫路, a clear tap 0.46–1.75 m beyond the carriageway edge keeps the selected side and any supplied heading. These are clearance margins inside the game's 2.1 m pavement. Tapping a seat or bin from the aerial view uses the strip on the road side of the shelter after the same collision checks. The stop and bin positions follow the street views above. The 5.15 m offset from the road centre is a gameplay measurement.

The mapped path and pedestrians hold that offset south past the last bin before turning back towards the hedge. [Start next to the blue bin](../index.html#explore/411.23/251.98/12). The two regressions in `tests/fuyin-landing.cjs` and `tests/fuyin-stop-walk.cjs` cover both pavement choices, the five seats, all three bins and the walk through the junction.

### Passing the street furniture

The two map walks turn around eleven generated seats or bin pairs and one tree near the northern end. The west lamp near station 656 m and the generated bench beside it left less room than the walker needs. That one bench is omitted after the random selection so later street furniture keeps its positions. The bends and the furniture are gameplay estimates. The photographic evidence above concerns the bus stop.

On the [north approach](../index.html#explore/419.78/-507.1/12) the gap between a tree and the hedge allows the player centre to move 13 cm either side of the line. The adjoining map strips allow 22 cm either side. Both profiles use the same paths. The [map loop](../tests/campus-map-start.test.mjs) follows both pavements between the two zebra crossings. The [3D check](../tests/campus-paths.cjs) samples the centre and both edges at intervals of at most 10 cm for collisions and displaced starts.

### Roof and column joints at 翠湖居

Compare the [hip tiles](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800121705021607522159B&from=PC), [joint below the valley](https://mapsv0.bdimg.com/?qt=pdata&pos=3_9&z=5&sid=09004800121705021607522159B&from=PC) and [straight columns at the south end](https://mapsv0.bdimg.com/?qt=pdata&pos=3_10&z=5&sid=09004800121705021607503859B&from=PC) with the [view across the road](../index.html#survey/415.4/250/282/1/60/1.62). The bus obscures part of the row. Repeating the same joint across five bays, the widths of the hip tiles and seams, and the shading are estimates.

The hips share the roof slopes and the columns meet the underside of the fascia directly. Removing the projecting beams, column caps and hidden faces saves 264 triangles across the shelter. The tiles reuse the existing texture.
