# Riding over the rubber strips and painted tables

On 祈福大道, [学院路](college-road.md) and 福怡路, look for alternating black and yellow modules across the street. At 18 km/h the front and rear tyre sounds should be about 0.3 seconds apart when riding straight across. Sound follows the game's mute control. The browser's reduced motion preference disables the added camera lift and pitch. The bike itself still moves.

On [福宁路](funing-road.md), the [northbound ride](../index.html#serenity) crosses a narrow striped row 5.7 m from the start. The 7.2 m span and 38 bands are estimates based on the two May 2017 panoramas. The strip reaches both lanes and leaves 65 cm free at each kerb.

The [晓峰园 approach](xiaofeng-street.md) has three sets of opposed yellow triangles. They follow the bend, past the tower entrance and the white crossing. Another set stands beside the [倚云居 fire gate](yiyun-street.md). Another precedes the [迎风阁 crossing](breeze-street.md). Two more mark the [山泉居 approaches](spring-approach.md). Two more flank [the school driveway and 十六街](college-gates.md). The [school approach](academy-front.md) has two more painted tables. The [shaded 绿怡南路 frontage](luyi-shade.md) has another. See also the painted ridges on [九街](shan-ninth-road.md), [二街](shan-spine.md) and the [west drive in 海晴居](haiqing-west.md). The current model has 132 painted tables and 80 rubber strips, including two at the ends of [福华十七街 and 十八街](funing-garden.md) and two near [福华五街 and 六街](funing-inner.md). Four more strips mark the [gates south of 绿怡南路](cuihu-gates.md) and one lies near the [southern bend in 天湖居](horizon-parking.md).

## Shape and placement

The original game marked 41 approximate locations. Some straight rows had drifted away from the curved streets. On the western carriageway near local z = 5 m, the old row centre sat 7.4 m off the centre of a 7.6 m-wide road. The clipping rule left only a few modules.

[The placement pass](../speed-humps.js) locates each row on its road, turns it across the local direction of travel and fits whole modules. The original rows use half-metre modules with at least 60 cm free on each side for drains. The narrower diagonal bands have a different pitch. Each strip sits in a straight three-metre section. Heights follow the same triangle diagonal as the road mesh. The 1,343 rubber modules add 53,720 triangles in the existing kerb batches. They share the street lighting material.

- [China's national standards portal](https://std.samr.gov.cn/hb/search/stdHBDetailed?id=A699784788C2F344E05397BE0A0A8F18) identifies GA/T 487-2020, 橡胶减速丘. [The published draft, section 4](https://hbba.sacinfo.org.cn/portal/download/d86cd9e81e7bc64a469bb15c4008cd85f5c0fc2b270410422259b0fe113ba0fa#page=5) describes alternating colours, curved or trapezoidal profiles and recessed bolt holes.
- [A Guangxi procurement example](https://www.qianlima.com/bid-636538998.html) gives 500 × 350 × 50 mm modules. Those dimensions informed the scale of the model. It uses narrow seams, a segmented curved profile and dark mounting marks.

The game retains the locations as artistic estimates. A [street photograph](bqu-evidence.md) shows a strip near the 福临十一街 sign. A [second photograph](aqu-evidence.md) shows one on 福祥八街. A third short row sits west of the gate on [绿怡花园十八街](garden-lane.md) and another crosses the southbound lane at the [main entrance](gate-approach.md). The [mesh and wheel tests](../tests/speed-humps.test.mjs) cover all 212 locations.

At [倚湖湾](yihu-service.md) eight half-metre rubber sections cross the lane by the silver car. The short white centre marks resume beyond the strip. [The drive between 8座 and 9座](yihu-east.md) has a second eight-module strip at 43.5 m just before the red brick. At the [绿怡居 garden walk](cuiyi-walk.md) there is a painted table on 祈福大道 and a rubber strip on 十二街.

## 绿怡十五街 and the 月明轩 shuttle stop

The [view west along 十五街](https://map.baidu.com/@12616639.68,2611824.72,19z#panoid=09004800011705030939028679B&panotype=street&heading=270&pitch=-6&l=19&tn=B_NORMAL_MAP) on 3 May 2017 shows diagonal bands between the parked red car and the east junction. The [gate sightline](cuiyi-fifteen.md) suggests a position near x 86. The model places the crest at x 85.7, just inside the last complete straight section before the bend. Its 18 modules span 3.2 m and leave 70 cm clear at either side. The renderer samples the road at its actual mesh boundaries even though the strip is off centre within that section.

At 月明轩 the [shelter side](https://mapsv0.bdimg.com/?qt=pdata&pos=2_1&z=4&sid=09004800011705031024529859B&from=PC) and [far kerb](https://mapsv0.bdimg.com/?qt=pdata&pos=2_3&z=4&sid=09004800011705031024529859B&from=PC) of the same day's survey show two opposing rows of yellow triangles across both lanes. The shuttle stop layout places the crest 27.1 m before the split entrance on road 20, with 5.26 m between the table and the nearest zebra edge. The model estimates 12 teeth per slope, a 7.08 m span and a 26 cm gutter at each end. Both sites use the game's 5 cm crest. The photos establish patterns and relative placement, leaving dimensions and height uncertain.

## The painted table on 绿怡南路

[Look west from the junction](https://teozeng.dev/clifford-ride/#hujing26). The [street photograph](https://image1.ljcdn.com/hdic-resblock/d317c1cc-6261-4b25-8dac-daf510f3685b.JPG) shows two rows of yellow and charcoal triangles across the road near the corner house. A pale band in the [overhead imagery](hujing-evidence.md) helps place the ridge just west of its front door. The road rises gently here in the model. The photo alone cannot establish the height.

The reconstructed table spans 8.75 m, with 14 painted triangles on each slope. The two colours meet along shared edges so they stay visible at grazing angles. Both wheels follow a smooth 1.88 m profile with a 5 cm crest. These dimensions and the degree of paint wear are estimates.

## Northbound on 学院路

[The second table](school-garage.md#the-crossing-at-鸿福路) has seven teeth on each slope. Its centre lies 2.75 m east of the road axis. Both the mesh and the wheel response follow this offset, leaving southbound traffic on the flat. The two levels of detail calculate the height under the paint from their own road triangles.

## Contact and motion

Each bicycle tyre samples a rounded approach to the strip at intervals of up to 7.5 cm between frames. The front wheel follows the steering pivot at the head tube. The rear tracks the frame. Smoothing each wheel separately gives a brief nose-up motion followed by nose-down motion. Crossing a seam between adjacent pieces counts as riding on a single strip. The 1.49 m axle spacing comes from the rendered bicycle.

Street traffic uses front and rear axle samples for the visual rise and tilt of cars and buses. These are visual approximations. Grade, speed, route following and collision detection are unchanged. The rider can still coast over a hump at full speed. The tyre sound is a short synthesized impact. The response has no measured suspension or tyre-pressure calibration.

Run `node --test tests/speed-humps.test.mjs` to check all crown heights against the generated triangles, lateral clearances and tyre timing. The cases include a crossing between frames at 11.5 m/s, angled and reverse crossings, steering lock, rest and relocation.

## 绿怡花园 and 祈福大道

The May 2017 panoramas show yellow teeth across the carriageway, including on the divided road and its service lane. The new set has fourteen painted ridges and one diagonal rubber strip. Three parked cars move to clear spaces on the same kerb. Positions use the closest suitable three-metre surface cell, with enough space for the ramps, lane markings and junctions. The heights are estimates.

Compare [绿怡东路 north barrier](https://map.baidu.com/@12616637.85,2611957.11,19z#panoid=09004800011705030939244779B&panotype=street&heading=0&pitch=0&l=19&tn=B_NORMAL_MAP), [the park approach](https://map.baidu.com/@12616640.58,2611746.19,19z#panoid=09004800011705030938505489B&panotype=street&heading=180&pitch=0&l=19&tn=B_NORMAL_MAP), [the palms](https://map.baidu.com/@12616640.69,2611531.09,19z#panoid=09004800011705030938157569B&panotype=street&heading=180&pitch=0&l=19&tn=B_NORMAL_MAP), [绿怡十街](https://map.baidu.com/@12616625.31,2611591.83,19z#panoid=09004800011705030944392719B&panotype=street&heading=270&pitch=0&l=19&tn=B_NORMAL_MAP), [the west service lane](https://map.baidu.com/@12616361.73,2611652.16,19z#panoid=09004800011705030947046659B&panotype=street&heading=180&pitch=0&l=19&tn=B_NORMAL_MAP) and [绿怡南路](https://map.baidu.com/@12616775.56,2611257.45,19z#panoid=09004800011705030953347529B&panotype=street&heading=90&pitch=0&l=19&tn=B_NORMAL_MAP).

## Hospital approaches

Six additional [raised crossings and ramps](../hospital-tables.js) follow the paired yellow triangles in the [east](https://map.baidu.com/@12616384,2612160,19z#panoid=09004800122212271219348216P&panotype=street&heading=0&pitch=0&l=19&tn=B_NORMAL_MAP) and [west](https://map.baidu.com/@12616363,2612165,19z#panoid=09004800122212271216483066P&panotype=street&heading=180&pitch=0&l=19&tn=B_NORMAL_MAP) carriageways of the hospital approach, on [鸿福路 by the corner](https://map.baidu.com/@12616308,2611997,19z#panoid=09004800122212280902070966P&panotype=street&heading=270&pitch=0&l=19&tn=B_NORMAL_MAP), [beside the exit](https://map.baidu.com/@12616212,2612005,19z#panoid=09004800122212280845259776P&panotype=street&heading=270&pitch=0&l=19&tn=B_NORMAL_MAP) and [by the shops](https://map.baidu.com/@12616169,2612004,19z#panoid=09004800122212280845331656P&panotype=street&heading=270&pitch=0&l=19&tn=B_NORMAL_MAP). The [interior table on road 612](https://map.baidu.com/@12616199,2612074,19z#panoid=09004800121911041629293968V&panotype=street&heading=0&pitch=0&l=19&tn=B_NORMAL_MAP) is south of the covered link. The interior panorama dates to November 2019 and the others to December 2022.

The tables share the existing 5 cm profile. The centre positions are estimates in the nearest full three-metre road cell clear of a side road, dash and zebra paint. One generated car bay inside the hospital was on the raised surface and has been removed.

## Paired triangles on 福怡路

In the 28 December 2022 Baidu panoramas, adjacent frames distinguish a crossing with parallel white stripes from a table with two rows of ochre arrowheads. The table is on the approach to the crossing. The five new ridges have centred tips pointing away from the crest, twelve repeats per slope and an 8 m span. The count, width, 5 cm rise and longitudinal placement are estimates. Each is registered to a clear 3 m road mesh cell between the lane dashes, with the existing opposite carriageway left unchanged.

| Approach | In-game north/south coordinate | Source frames |
| --- | ---: | --- |
| Northbound, hospital exit | −673.89 | [Before the ridge](https://map.baidu.com/@12616008,2612075,19z#panoid=09004800122212280857433586P&panotype=street&heading=0&pitch=-8&l=19&tn=B_NORMAL_MAP) and [the crest](https://map.baidu.com/@12616008,2612084,19z#panoid=09004800122212280857446086P&panotype=street&heading=0&pitch=-10&l=19&tn=B_NORMAL_MAP) |
| Southbound, market | −628.54 | [Facing the booth](https://map.baidu.com/@12615989,2612034,19z#panoid=09004800122212280901177106P&panotype=street&heading=180&pitch=-8&l=19&tn=B_NORMAL_MAP) and [reverse view](https://map.baidu.com/@12615989,2612025,19z#panoid=09004800122212280901191476P&panotype=street&heading=0&pitch=-8&l=19&tn=B_NORMAL_MAP) |
| Northbound, south of Hongfu | −562.89 | [Before the crossing](https://map.baidu.com/@12616008,2611958,19z#panoid=09004800122212280857242886P&panotype=street&heading=0&pitch=-9&l=19&tn=B_NORMAL_MAP) and [looking back](https://map.baidu.com/@12616008,2611969,19z#panoid=09004800122212280857260836P&panotype=street&heading=180&pitch=-10&l=19&tn=B_NORMAL_MAP) |
| Northbound, bus shelter | −391.90 | [Approach](https://map.baidu.com/@12616008,2611769,19z#panoid=09004800122212280857015046P&panotype=street&heading=0&pitch=-8&l=19&tn=B_NORMAL_MAP) and [shelter](https://map.baidu.com/@12616008,2611779,19z#panoid=09004800122212280857029426P&panotype=street&heading=180&pitch=-10&l=19&tn=B_NORMAL_MAP) |
| Northbound, next opening | −253.90 | [Beside the black car](https://map.baidu.com/@12616009,2611627,19z#panoid=09004800122212280856400756P&panotype=street&heading=0&pitch=-8&l=19&tn=B_NORMAL_MAP) and [before the ridge](https://map.baidu.com/@12616009,2611618,19z#panoid=09004800122212280856381066P&panotype=street&heading=0&pitch=-8&l=19&tn=B_NORMAL_MAP) |

The market table is shifted a few metres north of the photographed centre to clear a parked vehicle. The white bands closer to z = −276 are a pedestrian crossing.

## From the school to the lake

The May 2017 frames show pairs of painted triangles with a dark ground. Along 学院路 the middle and southern crests replace two narrow rubber strips. The positions below use the nearest clear cells on the road mesh. Three cars have moved to adjacent spaces.

| Road | Table positions in game metres | Baidu panoramas |
| --- | --- | --- |
| 绿怡南路 | x −63 | [1](https://map.baidu.com/@12616460.88,2611257.24,19z#panoid=09004800011705030952449749B&panotype=street&heading=71&pitch=-8&l=19&tn=B_NORMAL_MAP) |
| 学院路 | z 98, 164, 248, 323 | [1](https://map.baidu.com/@12616787.45,2611248.12,19z#panoid=09004800011705030931432499B&panotype=street&heading=185&pitch=-8&l=19&tn=B_NORMAL_MAP), [2](https://map.baidu.com/@12616787.49,2611173.31,19z#panoid=09004800011705030931569429B&panotype=street&heading=359&pitch=-8&l=19&tn=B_NORMAL_MAP), [3](https://map.baidu.com/@12616787.53,2611092.92,19z#panoid=09004800011705030932097709B&panotype=street&heading=359&pitch=-8&l=19&tn=B_NORMAL_MAP), [4](https://map.baidu.com/@12616788.42,2611006.42,19z#panoid=09004800011705030932312199B&panotype=street&heading=358&pitch=-8&l=19&tn=B_NORMAL_MAP) |
| 湖景路 | z 107, 206, 437 | [1](https://map.baidu.com/@12616655.32,2611243.09,19z#panoid=09004800011705030936365439B&panotype=street&heading=187&pitch=-8&l=19&tn=B_NORMAL_MAP), [2](https://map.baidu.com/@12616655.37,2611133.88,19z#panoid=09004800011705030936207259B&panotype=street&heading=358&pitch=-8&l=19&tn=B_NORMAL_MAP), [3](https://map.baidu.com/@12616658.03,2610875.49,19z#panoid=09004800011705030935443049B&panotype=street&heading=360&pitch=-8&l=19&tn=B_NORMAL_MAP) |
| 环湖北路 | x 263 | [1](https://map.baidu.com/@12616819.15,2610948.69,19z#panoid=09004800121705021606587549B&panotype=street&heading=268&pitch=-8&l=19&tn=B_NORMAL_MAP) |

The eastern shore keeps the full set of transverse road cells in compact mode. The paint and surface now use the same subdivision rule in both modes.

## Southern parking aisles and junctions

In the May 2017 coverage the two parking aisles on 祈福大道 have different intervals between crests. The earlier model used ten equally spaced rubber strips across the two lanes from the roundabout to z 600. Seven painted tables replace them. The white motorway-style dividers are gone. The diagonal parking rows limit the width of the tables on the west side. The remaining positions beyond this section are provisional.

The numbered links open Baidu street views. The positions in metres use the nearest clear pavement cell. The linked cameras can be a few metres ahead of or behind the marking.

| Street | Game coordinate | Views |
| --- | --- | --- |
| 祈福大道 east | z 167, 287, 365, 506 | [1](https://map.baidu.com/@12616396.97,2611171.11,19z#panoid=09004800011705030952270609B&panotype=street&heading=8&pitch=-8&l=19&tn=B_NORMAL_MAP), [2](https://map.baidu.com/@12616395.31,2611043.33,19z#panoid=09004800011705030952104549B&panotype=street&heading=359&pitch=-8&l=19&tn=B_NORMAL_MAP), [3](https://map.baidu.com/@12616395.34,2610961.1,19z#panoid=09004800011705030951592289B&panotype=street&heading=1&pitch=-8&l=19&tn=B_NORMAL_MAP), [4](https://map.baidu.com/@12616396.26,2610802.48,19z#panoid=09004800011705030951372449B&panotype=street&heading=360&pitch=-8&l=19&tn=B_NORMAL_MAP) |
| 祈福大道 west | z 246, 327, 465 | [1](https://map.baidu.com/@12616364.58,2611075.3,19z#panoid=09004800011705030949083159B&panotype=street&heading=180&pitch=-8&l=19&tn=B_NORMAL_MAP), [2](https://map.baidu.com/@12616364.61,2611010.16,19z#panoid=09004800011705030949187619B&panotype=street&heading=178&pitch=-8&l=19&tn=B_NORMAL_MAP), [3](https://map.baidu.com/@12616365.52,2610854.59,19z#panoid=09004800011705030949422279B&panotype=street&heading=179&pitch=-8&l=19&tn=B_NORMAL_MAP) |
| 湖景路 | z 572, 707, 842 | [1](https://map.baidu.com/@12616658.94,2610733.22,19z#panoid=09004800011705030935217449B&panotype=street&heading=184&pitch=-8&l=19&tn=B_NORMAL_MAP), [2](https://map.baidu.com/@12616658.96,2610584.98,19z#panoid=09004800011705030934555769B&panotype=street&heading=181&pitch=-8&l=19&tn=B_NORMAL_MAP), [3](https://map.baidu.com/@12616659.87,2610442.61,19z#panoid=09004800011705030934276899B&panotype=street&heading=182&pitch=-8&l=19&tn=B_NORMAL_MAP) |
| 环湖西路 | z 599, 668, 758, 848 | [1](https://map.baidu.com/@12616790.27,2610712.14,19z#panoid=09004800121705021606156769B&panotype=street&heading=0&pitch=-8&l=19&tn=B_NORMAL_MAP), [2](https://map.baidu.com/@12616789.31,2610631.73,19z#panoid=09004800121705021606033419B&panotype=street&heading=0&pitch=-8&l=19&tn=B_NORMAL_MAP), [3](https://map.baidu.com/@12616790.29,2610541.59,19z#panoid=09004800121705021605496059B&panotype=street&heading=360&pitch=-8&l=19&tn=B_NORMAL_MAP), [4](https://map.baidu.com/@12616789.47,2610431.04,19z#panoid=09004800121705021605286499B&panotype=street&heading=355&pitch=-8&l=19&tn=B_NORMAL_MAP) |
| 环湖南路 | x 150, 210, 261 | [1](https://map.baidu.com/@12616694.0,2610411.29,19z#panoid=09004800121705021555466769B&panotype=street&heading=92&pitch=-8&l=19&tn=B_NORMAL_MAP), [2](https://map.baidu.com/@12616763.88,2610410.98,19z#panoid=09004800121705021556027049B&panotype=street&heading=90&pitch=-8&l=19&tn=B_NORMAL_MAP), [3](https://map.baidu.com/@12616811.66,2610408.56,19z#panoid=09004800121705021557146779B&panotype=street&heading=88&pitch=-8&l=19&tn=B_NORMAL_MAP) |
| 绿怡南路 | x -519, -528 | [1](https://map.baidu.com/@12615972.92,2611264.76,19z#panoid=09004800011705030958292499B&panotype=street&heading=269&pitch=-8&l=19&tn=B_NORMAL_MAP), [2](https://map.baidu.com/@12615961.81,2611266.54,19z#panoid=09004800011705030958317519B&panotype=street&heading=89&pitch=-8&l=19&tn=B_NORMAL_MAP) |
| 祈福名都 | x -642, -597 | [1](https://map.baidu.com/@12615835.7,2611511.33,19z#panoid=09004800122212280848593356P&panotype=street&heading=269&pitch=-8&l=19&tn=B_NORMAL_MAP), [2](https://map.baidu.com/@12615887.67,2611510.79,19z#panoid=09004800122212280848512876P&panotype=street&heading=273&pitch=-8&l=19&tn=B_NORMAL_MAP) |

The 福怡路 junction has a wide painted table and a separate diagonal band with smaller modules. On the 祈福名都 approach the two ridges east and west of the opening follow the December 2022 views. A parked car moves to the next bay. The game retains one continuous two-way road by this frontage.

## Southern avenue and 湖景一街

The palm median separates the [east side](https://map.baidu.com/@12616397.18,2610565.7,19z#panoid=09004800011705030951042349B&panotype=street&heading=358&pitch=-8&l=19&tn=B_NORMAL_MAP) from the two western tables at the [opening](https://map.baidu.com/@12616367.33,2610637.03,19z#panoid=09004800011705030950122979B&panotype=street&heading=178&pitch=-8&l=19&tn=B_NORMAL_MAP) and [lake end](https://map.baidu.com/@12616367.34,2610468.85,19z#panoid=09004800011705030950338229B&panotype=street&heading=177&pitch=-8&l=19&tn=B_NORMAL_MAP). The 2017 views show a full paired row of triangular markings. The older approximation of four small rubber strips has been removed. The two other banks of teeth are on 湖景一街 beside the [white blocks](https://map.baidu.com/@12616329.82,2610433.35,19z#panoid=09004800011705031018033169B&panotype=street&heading=90&pitch=-8&l=19&tn=B_NORMAL_MAP) and [walled compound](https://map.baidu.com/@12616169.44,2610433.96,19z#panoid=09004800011705031017424849B&panotype=street&heading=89&pitch=-8&l=19&tn=B_NORMAL_MAP). One parked car moves one space away from the ridge.

The 2021 [western turn past 祈福名都](https://map.baidu.com/@12615602.58,2611496.75,19z#panoid=09004800122101261313573425A&panotype=street&heading=227&pitch=-8&l=19&tn=B_NORMAL_MAP) differs from the game's survey line by about 22 m laterally. We keep the crossing on the mapped bend at approximately the photographed easting. All six stations follow three-metre paving cells. The clear width, counts of teeth and bump profile are inferred.

## C区 street mouths

The 2 May 2017 views show a narrow band of yellow diagonals across each C street at both ends, 8 to 10 m in from the avenue. [Forty two strips](../speed-humps.js) of fourteen modules follow them. See [C区 corners](cqu-corners.md) for the views and for how sure each detail is.
