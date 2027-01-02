# 祈福新邨 district and route checklist

Current work covers Clifford Estates only. The older map inventory includes surrounding parcels. Those are retained for reference and excluded from the work queue. The estate outline cuts across the private 祈福名都 parking drive, so both rows are tracked with the same development. 学院路 and the school retain their [separate film review](school-bilibili.md) and [public account sources](wechat-sources.md). The [street index](estate-survey.md) describes how to regenerate the geometry and local camera inventory.

## Following the garden paths on the rotating minimap

The [minimap](../garden-mini.js) follows the same 27 walking lines as the street map in [活力花园](huoli-garden.md), [祈福名都](mingdu-court-drive.md), [倚云居](yiyun-street.md), [半山臻品](banshan-evidence.md) and [祈福缤纷汇](binfen-walk.md). Turn on the [倚云居 bridge](../index.html#bike/-1136.3/518.46/0) to see the two pools on either side. The two passages at 海晴居 and the flared approach to 双帆亭 also appear on the minimap.

Muted green shapes mark the footprints of the 95 numbered towers. Sand-coloured strokes show walking routes. Narrow paths are drawn wider for phone screens, so the stroke width does not measure the space available to a vehicle. The [shape test](../tests/garden-mini.test.mjs) compares the lines and roofs, checks their estate location and verifies reuse of the 千色园 and 祈福湖 paths. The [browser test](../tests/yiyun-mini.cjs) samples the crossing and both pools while turning.

## 湖景一街 and 二十六街

* Follow the [planted median](hujing-median.md) past the crossing and walk to the [rear parking court](lakeview-south.md). Six cars can leave via the west opening. The bay count and exact markings are estimated from the aerial.
* Three daytime visitors follow the paths between the parking banks. At the [二十六街 shop](hujing-shop.md), two people face the notice case and recessed terminal while a third walks the forecourt. The activity is inferred from the layout. The [shop](../tests/hujing-people.cjs) and [court](../tests/lakeview-south-people.cjs) checks cover the sidesteps as well as the centre of each path.
* The basic crowd allocates one instance slot per person across the two rigs, halving its reserved transform and colour storage. Detailed character models are unchanged. The [compact view down 祈福大道](distance-subcells.md#dense-street-geometry) submits fewer triangles but still exceeds a million.

## Lake road and gallery views

* The [pool entry notice](lake-fountain.md) now clears its post. Its print remains schematic.
* [Distant trees](distance-subcells.md) retain their shadows in low surveys. The gallery comparison and four street views per browser matched the original pixels.

## Daytime residents and residential entrances

* Two visitors stand by the [半山臻品 panels](banshan-evidence.md), two neighbours chat at the [绿怡十五街 bend](cuiyi-fifteen.md) and three residents use the [倚云居 gate and parking row](yiyun-street.md). The conversations and exact positions are inferred. The gate openings, steps and travel lanes stay free.
* The four [D区 shared entrances](dqu-evidence.md#south-frontage-on-road-4) now have matching walks and steps in both profiles. The 第十九街 location remains tentative.
* The crowd renderer keeps nearby groups in a list with 20 m of extra coverage and rechecks actual range every frame. Camera jumps rebuild that list independently of vehicle traffic. These changes and the street details together add 1,056 gzip bytes to the packed app compared with 5491c73. No new model downloads.

## Walking heights and slopes

* [D区](dqu-doors.md#walking-up-to-the-sill) now supports the walker on the paved strip, landing and steps. Both profiles reached the sill at record 1428 and returned to the street.
* [A区](ac-unmatched.md#matching-the-path-surface-to-the-terrain) paths match the ground grid. The 138.40 m lawn circuit and 81.70 m passage walk passed on desktop Chromium and touch WebKit.
* At the [环湖西路 ramp](lake-recreation.md) the missing strip at the crest is closed. Both profiles walked 90.43 m with a peak change of about 2 cm per tick.
* [山泉居](shan-west.md) has smoother paving on the Eighth and Ninth Street slopes. The 626.26 m loop covered both ends of Ninth.
* [康怡居](kangyi-fifth.md) has closer agreement between the paving and foot height along Fifth and by the fountain. The local tests covered a 62.35 m walk and a 317.88 m drive.

The four paving revisions together remove 559 source triangles. The D区 height index adds no rendered geometry. The packed application grew by 708 bytes gzipped from c39a909.

## Four pedestrian connections

* [A区 passage](ac-unmatched.md#3444-and-the-path-between-福祥十六街-and-福祥十五街) connects 699 to 700 across the gap beside 3444. The through alignment under the trees remains an estimate.
* [Gate 3](wonderland-west.md#gate-3-north-kerb) has a raised north walk and a narrower trough. The 221.88 m loop now passes the pier with 1.5 cm maximum lateral deviation.
* At [the canal](club-canal-lights.md), a raised masonry sill makes the multicolour disc visible above the planter from the dry bank. Both profiles covered 142.25 m.
* From [road 688](ridge-tennis.md), the path to the tennis net follows the ground triangles. The 511.21 m test goes around the net and back to the road.

The four changes add 1,005 bytes of gzipped app code relative to 8adafb9. The source map and its road graph are unchanged.

## Residential approaches and the west garden wall

* At [千色园](qianse-cascade.md#west-entrance-paving), two square joints cross the slope below the cascade. The 76.68 m out-and-back test covers the pavement, stair and raised walk behind the panel.
* [绿怡二街](luyi-three.md) has two drive markers and a corrected cabinet mast. The walk to Third Street and back covered 66 m.
* [湖景十二街](lakeview-east.md) has two blue bins beside the black and yellow strip. The 44 m test passes the pair on foot.
* At [D区 1348](dqu-park.md), the right canopy has a folding rack above the lanterns. The frontage added 152 triangles and no calls in the two tested views.

The corrections use May 2017 Baidu views. The linked notes distinguish visible details from estimated dimensions. Both browser profiles completed the walks and the offline car swap. Gzipped app code grew by 941 bytes relative to 0da3087.

## People at the school, shops and shelters

* Seven daytime figures use the 小广场 paving and the court beside the two sports shelters. The [graduation film at 02:00](https://www.bilibili.com/video/BV1w4411K7jb/?t=120) and [sports day at 05:02](https://www.bilibili.com/video/BV1CJ41127ms/?t=302) inform the settings. The [school notes](international-wing.md) cover the programme and doorways.
* Four shoppers walk at [Gate 5](wonderland-food.md) and around the flower plaza. Two passengers wait at the mall shelter and six more at [月明轩](yue-stop.md), [半山会所](club-street.md) and [绿怡一街](luyi-first-stop.md). The May 2017 views establish the estate shelter layouts. All people, poses, timings and routes are inferred.
* Crowd updates now send only the occupied rows of each animation and transform buffer after initial allocation. Packed app code grew by 830 bytes gzipped from 1bd66bd. Desktop Chromium and touch WebKit rendered all eight locations and switched cars offline.

The low survey now includes the same campus groups as the walking view. At `#survey/358.1/-477.06/106/-10/66/3.05`, the two figures between 11B1 and 11B2 stay on the raised deck. Both profiles showed changing gestures at fixed positions. The campus groups remain outside the traffic simulation and disappear in the high overview.

## Across 祈福湖 from the landing to the north shore

* [环湖南路 plaza](lake-plaza.md#looking-through-the-arches-from-环湖南路) has new lighting and three walkers on the diagonal basin circuit. The 65.80 m plaza loop and the 282.25 m dock walk both passed, including the opening under the lamps.
* The [northern trail](lake-north-trail.md) has a bicycle sign beside the red canopy. The 418.69 m through walk passed. The sign wording and continuation of the upper path remain unclear.
* At the [lake garden entry](lake-garden-entry.md), booth 55 has corrected glazing and a relocated number. Both profiles drove out of the bay, crossed to the island and returned on foot.
* The [湖景二十六街 shelter](hujing-shop.md) has a separated canopy skin and a clearer notice case. Both profiles walked the 157.27 m shop loop.

The four models together save 996 full-detail static triangles. The new walkers share the existing crowd. Packed app and shared code grew by 1,862 bytes to 3,167,164 bytes gzip. Compressed world data remains 841,318 bytes. The plaza notes record the high cost of the long view towards the opposite shore.

A [subsequent camera pass](render-submissions.md#looking-across-祈福湖-from-环湖南路) reduced submissions in that daylight view by 14.88% on desktop and 13.47% on touch WebKit. Both profiles drove from the south bay, left the car and completed the 108.09 m walk onto the landing. The packed app and shared code grew by 154 bytes to 3,167,318 bytes gzip. The world file is unchanged.

## Three avenue stops, the play garden and the café

Four daytime passengers now wait at [three 祈福大道 shelters](luyi-stops.md#three-places-to-wait-along-祈福大道). At the north stop, seven slabs extend the path over the old seam under the bench. The [Twelfth Street stop](cuiyi-stop.md) has double-sided signs and a layered case. The [青怡居 slide](qingyi-play.md) has a continuous lip and the [倚湖湾 café](yihu-shops.md#walking-up-to-the-café) now has a clear opening between the two lattice runs.

| Approach | Return distance on desktop Chromium and touch WebKit |
| --- | ---: |
| [Garden 576 to the northern bench](../tests/luyi-stops.cjs) | 24.78 m |
| [Garden 579 to the Twelfth Street shelter](../tests/cuiyi-stop.cjs) | 44.50 m |
| [Seventh Street from the slab bench](../tests/luyi-seventh.cjs) | 17.06 m |
| [Playground loop](../tests/qingyi-play-walk.cjs) | 75.72 m |
| [Shopfront to both door mats](../tests/yihu-parking.cjs) | 38.54 m |

The static geometry in these edits uses 2,386 fewer triangles before adding passengers. The [crowd check](../tests/estate-life.cjs) measures the animated figures separately, checks the three new stops in rain and after dark, and covers the existing track, canal and school stop. The packed app and shared code grew by 1,140 bytes to 3,165,302 bytes gzip. World data remains 841,318 bytes gzip.

## Bridge landing, canal roof and western footways

* On the [south bridge](wonderland-bridges.md) the covered gallery is now level with the deck. The stair slab stops at the first descending tread. The upper lift doors and threshold markings are inferred.
* Above the [canal promenade](club-canal-lights.md#metro-canopy-on-the-compact-terrace), the frog is visible on the compact canopy. The terrace, water, signs and planting supports together stay below the 7,000 triangle limit.
* At [court 681](equ-lake-ends.md) the alley now connects across the parking apron to the brick court. At the [湖畔豪庭 passages](lakeview-crosswalks.md#the-plaque-beside-path-719) the entrance signs and post bases follow the adjacent panoramas. No work extended into the commercial parcel beyond the western boundary.

Desktop Chromium and touch WebKit completed the 121.38 m bridge return, the 142.25 m canal walk, the 117 m lake court route and 178.67 m through the two western passages. The packed app and shared code rose by 749 bytes to 3,164,162 bytes gzip. The world file remains 841,318 bytes gzip.

## People on the pavement, track and promenade

[Three waiting passengers](fuyi-school.md#waiting-on-福怡路), [six walkers on the track](estates-track.md) and [three visitors by the canal](club-canal-lights.md) share existing animated models. These are local groups on the pedestrian side of the road. The walking and driving views and low surveys show them. The high aerial view leaves them out. The track empties at night or in heavy rain.

[Browser checks](../tests/estate-life.cjs) inspect the submitted instance rows and motion over 0.6 seconds. The three views peak at 25,576 pedestrian triangles on desktop and 3,492 on touch WebKit. These are measurements of the main camera in those views. The packed app and shared JS total 3,162,585 bytes gzip, up 785 bytes. World data remains 841,318 bytes gzip.

The next pass keeps the inside pair clear of the drain even when stepping around the player. Walkers choose a fresh side after a break and sample the pavement under their new position. The [track check](../tests/track-life.cjs) follows the pair from a low survey into Walk. The compact canal terrace now shows the glazed metro entrance behind the walkers. Replacing solid trim with visible faces brings the compact model from 6,943 to 6,929 static triangles. This pass adds 828 bytes of compressed JavaScript and leaves the world data unchanged.

## 福怡路 from the school crossing to 康怡雅园

* The [west finish and sprint lanes](estates-track.md) belong to 祈福新邨学校 on 晋福路. The [public walk](fuyi-school.md#beside-the-red-rail-end) follows the fence from the 5,6 and 8 stops. The two tests cover 1,109.13 m inside the campus and 570.54 m outside. The south gate stays closed. Enter from 晋福路.
* Across the junction the [青怡居 parking sign](qingyi-west.md) now stands behind the cap. Farther south the [康怡雅园 C/D approach](kornville-gate.md) drops the largest sprint step from 20.98 cm to 10.13 cm along the three tested offsets. The kerb remains 26 cm high. The lawn profile is an estimate.
* App and shared JS total 3,161,800 bytes gzip, up 1,251 bytes. World data remains 841,318 bytes gzip. The mobile track texture costs about 814 KiB more including mipmaps. At the crossing the extra crowns and bicycle raised submitted triangles from 3,400,452 to 3,403,143 on desktop and from 941,377 to 943,941 on mobile, with one extra draw call in each case. The bicycle mesh savings apply across the estate.

## 学院路 school walks and entrance rendering

* From 小广场 follow the [CA route](secondary-events.md) up both stair flights to the glass discussion area and classroom. The 111.30 m test returns to the entrance. The film establishes the furniture and the partition. Placement beside the foyer remains a reconstruction.
* The [祈福英语实验幼儿园 courtyard](experimental-court.md) has a 110.38 m circuit by the presentation window and play equipment. The turquoise band and window divisions follow 2021 and 2024 photographs. This is a separate campus from 倚湖湾.
* [Upper Elementary](school-reading.md#looking-back-through-the-doors) renders the view through the entrance at lower cost. App and shared JS total 3,160,549 bytes gzip, up 1,868 bytes across the three changes. World data remains 841,318 bytes gzip.

## 倚湖湾 track and 康怡雅园 inner lanes

* [倚湖湾幼儿园](lakeside-kindergarten.md) now has a continuous 184.63 m round trip through the gate to the far end of the lanes. The 2025 imagery supports a ground track. The north side is an estimate. The [primary gallery](primary-events.md) also distinguishes three school venues and documents the Upper Elementary display wires.
* [康怡雅园](kangyi-villas-evidence.md) gained fitted porch lights, [gate openings](kornville-gate.md) and [pool planting](kornville-pool.md). In Chromium and touch WebKit the same walker followed all 59 segments of roads 1093–1106 in 3,582 m including retracing dead ends. This tests continuity along the modelled streets. It cannot verify individual façades. The next 福怡路 pass graded the lawn edge at the C/D approach.
* The packed app and shared JS total 3,158,681 bytes gzip, up 1,477 bytes. World data remains 841,318 bytes gzip. The B-row side view at (−510, 391) dropped from 4,101,448 to 4,096,906 submitted triangles on desktop and from 1,140,119 to 1,138,025 on touch WebKit. Draw calls stayed at 603 and 269 respectively. These are single views, not frame-rate measurements.

## 祈福缤纷世界 above and below street level

The [south crossing](wonderland-bridges.md#walking-above-hongfu-road) now connects the pavement beside the school to the mall doors on foot. The turn under the canopy and two stair flights are inferred. The [east cafés](wonderland-east.md) use the 2019 shopfronts. The [silver sculpture basin](wonderland-basin.md) has continuous rails and aligned uplights. The [separate shopping row in the RedNote film](wonderland-crossing.md#checking-the-turns-from-both-sides) remains unplaced.

Desktop Chromium and touch WebKit covered the 121.38 m bridge return, tested aerial re-entry above the carriageway, and drove from 18 different drop-off positions per profile. The rail and lighting work removes 1,104 triangles. The approach adds 12. App and shared code grew by 1,228 bytes under gzip. World data stayed at 841,318 compressed bytes.

## 福宁路 and the Lower Elementary entrance

The [west footway](funing-road.md#from-d区-to-the-two-school-gates) now joins the [Elite kindergarten](elite-kindergarten.md) frontage. The 248.09 m test covers the D区 crossing, the gate and the onward link to 毓贤学校. The separate [Lower Elementary route](lower-gym.md#walking-and-rendering) covers 186.66 m from the lawn through the atrium to the stage and back. Both passed on desktop Chromium and touch WebKit. Each profile also drove out of eight 毓贤 parking positions.

The compressed app and shared code grew by 885 bytes. World data stayed at 841,318 compressed bytes. The eight pool figures use 1,894 fewer vertices. The kindergarten bank saves 18 triangles while the gym adds 14 and the new footway adds 144.

## 海晴居 entrance, clubhouse and garden bridge

Inside the estate, the [checkpoint](haiqing-checkpoint.md) has a revised grille, boom and lamps. The [clubhouse](haiqing-hall.md) has separate posters and white rails around a walkable landing. The [bridge](haiqing-bridge.md) has corrected stone posts, bins and approach paving. These passes use May 2017 Baidu views. The linked notes separate observed details from estimates.

Desktop Chromium and touch WebKit each covered the 84.14 m fountain circuit, the 40.62 m clubhouse walk and the 239.52 m bridge return. The app and shared chunk grew by 1,165 bytes under gzip. The compressed world stayed at 841,318 bytes.

## 环湖南路 to the lower landing

The [boat landing](lake-recreation.md) now connects to the [reflecting pool plaza](lake-plaza.md) through the existing pavilion. The four new openings in the game let the player reach both floating crosswalks. Real-world ramp dimensions and access remain uncertain. Two further walks checked the [sail entrance](lake-sail-gate.md) and the [forecourt at road 623](lake-forecourt.md) on desktop and mobile.

The marina, pool, sail gate and forecourt saved 624, 294, 76 and 74 source triangles respectively. Compressed app and shared code grew 1,898 bytes from 91ac950. World data stayed at 841,318 compressed bytes. With full graphics at 960 × 540, the overhead jetty view fell from 1,080,075 to 1,077,731 triangles (200 to 201 calls). The southwest view fell by 2,148 triangles in daylight and at night (501 to 503 calls). The initial view rose by 250,018 triangles with 20 fewer calls. First-view variability remains unresolved.

## The west parking row and north shore of 祈福湖

All four cars at the [west palm beds](lake-recreation.md) cleared their bays and travelled 10.21–10.45 m onto 环湖西路. In a separate continuous trip the player approached the red car along the rear walk, entered it, drove onto the road, stopped, got out and walked 685.79 m to the [three canopies](lake-north.md). The largest change of height was 7.75 cm per simulation step. Desktop Chromium and touch WebKit completed the trip with moving traffic paused. The connection across the grove at the end of 718 is unpaved in the game and unconfirmed on the ground.

On both profiles, separate walks covered 418.69 m on the north trail, 173.47 m through the [湖畔豪庭 openings](hupan-passages.md) and 157.27 m around the [湖景二十六街 shop](hujing-shop.md). The west row gained 64 triangles. The north terrace, passage walls and shop dropped 464, 124 and 46 respectively, for a net saving of 570 source triangles. Compressed app and shared code grew 1,253 bytes from 01ab97a. World data remained at 841,318 compressed bytes.

## From the 福怡路 shelter to the villa lanes and club canal

[Photo 3 at the track](fuyi-school.md) resolves the shelter roof, flags and rail openings. [Photo 1 at the canal](club-canal-lights.md) resolves the stepped seam through the coloured bands. The later sill correction clears the disc from the dry bank. Other low positions may still have some obstruction. The [康怡雅园 lanterns](kangyi-villas-evidence.md) retain their locations on both graphics settings. The renderer now stops checking small groups of triangles once the remaining hidden gap cannot justify another draw. Six WebGL comparisons including shadows matched.

Separate desktop and touch checks covered the 570.54 m school-side walk, the 142.25 m canal return, 182.40 m along the villas and 86.59 m by the pool. A 317.88 m drive passed all nine checkpoints around 康怡居. The compressed app and shared code grew by 413 bytes over c3dd0a9. World data stayed unchanged. Both browser profiles passed the offline car switch.

## 迎风阁 gardens and parking

The [street sign](breeze-plate.md), [shelter](breeze-street.md), [fence](breeze-fence.md), [roof frames](breeze-photo.md) and [tree landing](breeze-landing.md) share one walk. Desktop and compact profiles completed 288.38 m through both garden gates with a maximum height change of 1.91 cm per step. From each of the three bays the player entered a different car, drove 11.52–11.65 m onto road 20, stopped and stepped out.

Compared with 4b5a759, compressed app and shared files grew by 796 bytes. World data stayed at 841,318 compressed bytes. At 960 × 540 in full Chromium with shadows refreshed, the overhead landing view fell from 1,218,120 to 1,214,760 triangles (182 to 185 calls). The broad tower view fell from 9,723,681 to 9,718,953 (2,125 to 2,127 calls). The close sign view rose from 1,319,031 to 1,383,511 (332 to 321 calls). These are individual frames. Rechecking the same six changed modules against 4b5a759 after 60 simulation ticks per pose instead of five resolved the apparent increase. The close sign fell from 1,434,951 to 1,430,251 triangles (320 to 321 calls) and the tower view from 9,759,941 to 9,755,213 (2,127 to 2,129 calls). These figures measure submitted geometry, not frame rate.

## From a parked car to the road

The [bay test](../tests/car-bays.cjs) checks a selectable approach, initial movement and an exit. It also checks that the selected body retains its original height and angles. The [driving tests](car-entry.md#leaving-the-parking-space) go further. Full Chromium and compact WebKit used the same controls and steering model for these departures.

| Start | Destination | What the drive revealed |
| --- | --- | --- |
| [学院路](xueyuan-road.md#pulling-out-opposite-the-recreation-center) | Both directions on 192 | The SUV pulled out opposite the Recreation Center. The northbound sedan passed the booth island. The camera now shortens its arm as it passes a tree. |
| [绿怡南路](cqu-canopy.md#driving-out-onto-绿怡南路) | Road 4 | Repositioned trees, two lamps and a parking space. Drivers left 24 forecourt spaces and 14 parallel spaces. |
| [倚湖路](yihu-east.md#pulling-out-at-7座-and-12座) | Road 19 | The white hatch and grey SUV face east. The white car can pull forward out of its space. The blue sedan at 12座 backs up first. |
| [天湖居 south shoulder](horizon-shoulder.md#pulling-out-on-the-slope) | 祈福天湖一街 | The original hillside could tilt a car on entry. Eleven tight parallel spaces now have tested routes into the lane. |
| [祈福医院 parking aisle](hospital-601.md#eastbound-departure-from-the-deep-row) | Road 67 via 601, 600, 603, 613 and 612 | Three cars obstructed the drive beside a hedge. The west row now holds them. The continuous test covers 492.68 m. |
| [钟福广场 undercroft](zhongfu-deck.md#driving-out-along-the-west-wall) | Road 424 | The service lane extends the reachable drive past the car park. The test ends 156.39 m from the starting bay. |
| [环湖北路 beside the lake](lake-garden-entry.md#from-the-lakeside-parking-bay-to-booth-55) | 烧烤园 on 717, then booth 55 on foot | The front step now meets the pavement and the shrubs leave the door clear. |
| [West yard](west-yard-drive.md) | Westbound road 20 | Take the van past the last bay and through the raised barrier. The new surface slopes down to the street. |
| [Mingdu](mingdu-evidence.md#turning-out-of-the-western-bays) | Road 20 | The western arcade aisle now reaches the turn beside the fountain. |
| [福华十七街](bqu-walk.md#seventeenth-entrance-and-parked-cars) | Road 258 | All 63 cars pulled out. Two tight pairs need a short reverse. |
| [福怡路](fuyi-span.md#leaving-a-parallel-bay-on-649) | Southbound road 649 | Two departures passed the mast and median. The camera now accounts for the tower base. |

To locate parking manoeuvres for further testing, run `BAY_REACH=1 node tests/car-bays.cjs`. Each line of JSON gives the profile and a `manoeuvres` list with coordinates, nearest road ID, reverse clearance and forward clearance. The check tries 1 cm and then 10 cm intervals up to 4 m on the original heading. With less than 4 m clear in both directions, a driver may need to turn or reverse. There were 676 such cars in full and 697 in compact, including 657 shared positions. The largest group by nearest road was 241 (59 cars in each profile).

| Short straight clearances by nearest road | Full | Compact |
| --- | ---: | ---: |
| 学院路 · 192 | 38 | 38 |
| 绿怡南路 · 4 | 19 | 19 |
| 福华十七街 · 258 | 19 | 21 |
| 倚湖路 · 19 | 25 | 25 |
| Western loop · 20 | 21 | 21 |
| 福怡路 · 649 | 20 | 20 |

The table includes cars already driven out. The [two tests on 192](../tests/xueyuan-departure.cjs) show why an early steering input matters. The [western loop](../tests/west-loop-parking.cjs) and [福怡路](../tests/fuyi-departure.cjs) runs now cover (−811.8, 792.8) on road 20, (−490, −206.5) and (−487.3, 804) on 649. All three have only 1.3–1.4 m of straight clearance each way. Compare the profiles at (776.06, −497.65) on road 692 and (751.87, −538.39) near road 672, both flagged only in full. The independent browser runs pause or stage through traffic. They do not establish a complete route from every bay.

### Pulling out of parallel spaces

Run `node tools/estate-departures.cjs` and `WEBKIT=1 node tools/estate-departures.cjs` on the local source server. The [diagnostic](../tools/estate-departures.cjs) selects ground-level cars within 3 m of a motor lane edge or on the road, with headings within 12 degrees of the road axis. It uses the existing estate polygon to classify starts. Each trial begins at a reachable door, enters that specific car, drives at least 8 m, stops within the lane, checks the heading and steps out. Other parked cars keep their collisions. Moving traffic is paused. Each output row includes its control sequence in 50 ms steps.

In both profiles all 1,973 parallel spaces inside the estate passed and finished facing a permitted direction. Of those, 42 used a longer manoeuvre or followed a bend, including six that reversed into the lane. The car at the [山泉居 fork](shan-gates.md) turns onto 12 before the inbound section of 15. Heading corrections cover 43 cars along [福怡路](fuyi-span.md), 39 more [parallel one-way spaces](../one-way-parking.js) and two at the lodge. These are driving choices based on street direction. The historical images cannot determine how each car parks today.

Across the wider map all 3,911 parallel spaces passed in full Chromium and compact touch WebKit. The [heading corrections](../one-way-parking.js) turn 30 additional parked cars in place on roads 93, 113, 118, 375, 649, 743, 777 and 847. Only the original coordinates and headings on the mapped one-way streets qualify. These orientations follow the game traffic rules. Street imagery does not establish the heading of every parked car.

The last trial on road 112 at (1971.2, 1380.1) initially failed on a sharp bend. With the same physics and cars, the driver pulled forward briefly, stopped, reversed in an S and straightened out, finishing 10.82 m from the starting position in both browsers. The [test](../tools/estate-departures.cjs) now tries this manoeuvre in either direction and rejects missed or wrong-way departures across the full set of parallel spaces. The 63 vehicles on the inaccessible [warehouse roof](warehouse-west.md) are scenery and excluded throughout. Ten previously parallel cars now use open diagonal bays on the [west side of 祈福大道](avenue-eight.md).

### Angled and set-back spaces

Run `BAY_TURNS=1 BAY_RANGE=7 node tools/estate-departures.cjs` on the local source server, then repeat with `WEBKIT=1`. This samples the other ground-level cars inside the estate up to 7 m from a motor lane edge. It tries [forward and reverse turns](../tools/bay-steering.js) as well as short corrections in narrow streets. A pass requires at least 8 m displacement, the centre and both ends in the lane, a permitted heading, a full stop and a successful exit. A failed script needs review. For example, one desktop trial aimed for road 224 but the driveway actually leads out to 6.

| Independent checks with passing traffic paused | Full | Compact |
| --- | ---: | ---: |
| Angled or set back, within 7 m | 3,559 | 3,559 |
| Passed with standard steering sequences | 3,423 | 3,427 |
| Additional starts with district manoeuvres | 136 | 132 |
| Still to check within 7 m | 0 | 0 |

Run [the district checks](../tests/district-drives.cjs) with `DRIVE_LOG=/tmp node tests/district-drives.cjs` against the local source server. The 23 checks share one scene per profile. The fixture saves 344 distinct starting positions in `full-checked.json` and `compact-checked.json`. Matching exact x and z prevents double counting when a car passes more than one test. Each trial starts with a door selection and ends with a stop and an exit.

The latest checks include the [circle and nearby courts](../tests/avenue-circle-drive.cjs), [eastern shop and metro bays](funing-mart.md#leaving-the-eastern-bays), [倚湖路 service posts](yihu-service.md#pulling-out-between-the-posts) and [E区](equ-evidence.md#parking-clearance). At the [northwest circle](../index.html#bike/-188.24/53.38/-0.977), reverse under half right lock to face the direction of the bend. The tested manoeuvres are examples. The real drivers’ directions and exact wheel angles are unknown.

Rebuild the [review list](../tools/parking-review.cjs) from one revision of the local source server. The two reports share starting coordinates even if the driver leaves by a different street. A separate output directory prevents earlier profiles from entering the count.

```sh
report=$(mktemp -d)
DRIVE_LOG="$report" node tests/district-drives.cjs &&
  BAY_TURNS=1 BAY_RANGE=7 node tools/estate-departures.cjs >"$report/exits0.json" &&
  WEBKIT=1 BAY_TURNS=1 BAY_RANGE=7 node tools/estate-departures.cjs >"$report/exits1.json" &&
  node tools/parking-review.cjs "$report" &&
  mkdir "$report/deep" &&
  cp "$report/"*-checked.json "$report/deep/" &&
  BAY_TURNS=1 BAY_BEYOND=7 BAY_RANGE=Infinity node tools/estate-departures.cjs >"$report/deep/exits0.json" &&
  WEBKIT=1 BAY_TURNS=1 BAY_BEYOND=7 BAY_RANGE=Infinity node tools/estate-departures.cjs >"$report/deep/exits1.json" &&
  node tools/parking-review.cjs "$report/deep"
```

### Deeper courts and driveway connections

The open-ended band includes 171 starts beyond 7 m and 37 where the local road index has no motor lane. Those 37 appear with a null road in the initial review. District tests now cover all 37. A null road means the nearby cell lacks a candidate, even when a route exists.

| Deeper starts inside the estate | Full | Compact |
| --- | ---: | ---: |
| Standard manoeuvres | 102 | 104 |
| Additional district departures | 106 | 104 |
| Unresolved | 0 | 0 |

The [green courts](../tests/deep-garden.cjs) use the [inbound lane on 青怡六街](qingyi-east.md#driving-west-from-the-bays) and [private concrete returns](kornville-court.md#turning-back-inside-the-fence). Two cars in the [lake court](../tests/deep-lake.cjs) leave by 5, the other three by 19. The [north and east rows](../tests/deep-north.cjs) include the hospital approach and 福宁路. The [western](../tests/deep-west.cjs) and [outer](../tests/deep-outer.cjs) trials check collision clearance. Some tracks cross open ground. Continuous paved access and real gate permissions remain unverified.

**All 5,740 ground-level cars inside the estate have a tested way out** in both full Chromium and compact WebKit. Each profile has 1,973 parallel starts, 3,559 other starts near a lane and 208 deeper starts. Each position counts once. The tests pause passing traffic and keep the other parked cars in place. [Live traffic and switching](car-entry.md) have separate checks. Cars outside the estate and display models on the warehouse roof are outside this count.

The last 31 starts follow the modelled drives below. The general 46 m limit beyond a nearby lane is unchanged. For 祈福名都, following the drive leads to road 20 even though 782 was closer to the row.

| Starting row | Additional starts | Route in the game |
| --- | ---: | --- |
| [倚云居](yiyun-street.md#driving-out-from-the-upper-row) | 4 | Follow the bend past booth 129 to road 20. |
| [晓峰园](xiaofeng.md#leaving-the-hillside) | 1 | Take the main drive north to road 20. |
| [毓秀小学](yuxiu-aisle.md) | 6 | Follow the chain fence downhill to 晋景路 on 20. |
| [毓贤学校](yuxian-drive.md) | 8 | Turn under the gallery through the partly open grille to 福宁路 on 705. The gate is closed in the reference photograph. |
| [祈福名都](mingdu-court-drive.md) | 12 | Take the broad southeast lane between the towers to 晋福路 on 20. |

### 祈福名都 inside the development

All 27 spaces on the [diagonal drive](mingdu-court-drive.md) now have a tested route to 晋福路. The game boundary used for the historical survey splits the driveway into 12 eastern and 15 western spaces. Their shared gate, tower footprints and aerial imagery establish the development connection. The 15 western starts are additional to the 5,740 above. The [bank arcade](mingdu-arcade.md) and [gate](mingdu-gate.md) have separate walking checks.

### Historical survey beyond the imported outline

Both profiles checked 813 starts. Standard steering covered 287. The [outer drives](../tests/outer-drives.cjs) replay 11 [钟福广场](zhongfu-market.md#driving-out-of-the-shop-facing-bays) cars, 21 western starts and 301 [northeastern starts](../tests/yard-drives.cjs). Two market starts overlap the standard set, bringing the total to **618 distinct departures per profile**. Moving traffic is paused during route checks.

The northeastern tests end on four roads. 146 reach the freight drive on 1064, 90 reach 耀福街, 41 reach 市广路 and 24 reach street 59. These are destination roads, which can differ from the nearest road at the bay. The [loading court](loading-fronts.md#western-parking-court) and [showroom paving](showrooms.md#following-the-forecourt) now support travel beyond the initial parking radius.

At the time of that survey, 195 per profile were unresolved. The 15 private 祈福名都 spaces in that group have since passed on both profiles. In the east, 52 are nearest road 1064, two nearest 耀福街, two nearest 市广路 and 51 have no motor lane in the local index. In the west, 25 have nearby streets and 63 have no local motor lane. The other 180 starts are outside the current scope. A missed steering sequence alone cannot establish that a car is trapped.

Use a separate output directory for this band. The review rounds its matching keys to one micrometre because three generated western positions differ by less than a trillionth of a metre between browsers. The output retains the original coordinates.

```sh
report=$(mktemp -d)
BAY_OUTSIDE=1 BAY_TURNS=1 BAY_RANGE=Infinity node tools/estate-departures.cjs > "$report/exits0.json"
WEBKIT=1 BAY_OUTSIDE=1 BAY_TURNS=1 BAY_RANGE=Infinity node tools/estate-departures.cjs > "$report/exits1.json"
DRIVE_LOG="$report" node tests/outer-drives.cjs
BAY_OUTSIDE=1 node tools/parking-review.cjs "$report"
```

The northeast pass also refines the [gate booth](freight-gate.md), [convenience store](warehouse-fronts.md) and [junction panels](yaofu-corner.md). The app and shared chunk together increased from 3,147,417 to 3,148,203 gzip bytes. World data stayed at 841,318 gzip bytes.

### District drives

| District | Coverage on both profiles |
| --- | --- |
| [康怡居 and 蝶舞轩](kangyi-island.md) | 40 starts nearest 21, 619, 447, 617 and 618. The new [drive around the fountain](../tests/kangyi-through.cjs) uses both sides of the entrance. |
| [青怡路 east](qingyi-circle.md) | 57 departures around the fountain on 68. |
| [Hospital garage](hospital-avenue.md) and [山泉居 bend](shan-bend.md) | Four drives from 610 and three onto 22. |
| [祈福缤纷世界](wonderland-front.md#leaving-the-two-drop-off-lanes) and [祈福广场](oldyard.md) | 18 drop-off cars to 724 and 568, plus ten around the curve on 538. Three previously parallel cars park perpendicular to the eastern exit. |
| [青怡路](qingyi-turn.md) | 44 radial spaces at the two ends of the street, on 90 and 574. |
| [海晴居](haiqing-departures.md) | 32 drives on 455, 457 and 458. |
| [West checkpoint](west-checkpoint.md) and [hospital](hospital-601.md#deep-bays-behind-603) | 15 departures to 20, plus 12 via the hospital aisle onto 601. |
| [祈福大道 north of the circle](avenue-eight.md) | 245 departures in the second survey on 7. The red car also drove south, with a separate walk behind the row. |
| [Southern arm](south-avenue.md) and [northbound median](northbound-bays.md) | [433 drives](../tests/south-avenue.cjs) on 17 and 18 including the bays beside the cross lanes. |
| [福怡路](fuyi-court.md) and [青怡居](qingyi-west.md) | 91 cars on 224 and four via the garden entrance to 6. [Longer check](../tests/fuyi-court-drive.cjs) for ten cars. |
| [山泉居](shan-west.md) | 88 departures on the western rows, with a [separate drive through 二街](../tests/shan-second-drive.cjs). |
| [学院路](xueyuan-road.md#pulling-out-opposite-the-recreation-center) | 45 departures in the second survey on 192. |

See [collision checks, rendering costs and download sizes](car-entry.md#driving-collision-cost-and-passing-cars).

## Driving between streets

After [taking a car](car-entry.md), drive through the [hospital junction](hospital-link.md#turning-south-of-the-link). Two 113° turns between roads 609 and 612 that failed with the original parking now pass. Other changes connect the [环湖北路 crossings](east-court.md#lower-turn-at-环湖北路), level the [祈福大道 landing](avenue-approach.md#northern-landing-at-the-palm-circle) and clear the [绿怡花园 ramp](luyi-verge.md#the-turn-from-十八街).

The [turn survey](../tools/estate-turns.cjs) uses the same source server and estate index as the straight clearance test below. Run `node tools/estate-turns.cjs` and repeat with `WEBKIT=1`. The [path generator](../tools/turn-path.js) takes pairs of different streets with a shared mapped vertex, an allowed direction, at least 10 m on each leg, a chord of at least 8.8 m over the nearest 9 m, and a turn of 45° to 120°. It tests the actual sedan rear axle and steering response at 3 m/s on dry ground, including 3 m of approach and 4.5 m to straighten.

| Check | Full Chromium | Compact touch WebKit |
| --- | ---: | ---: |
| Ground-level parked cars with door, exit and initial movement clearance | 8,491 | 8,491 |
| Road stations with a clear sedan position | 87,869 | 87,869 |
| Directed turns with a clear line | 1,243 | 1,243 |

The [walking check](../tools/estate-rides.cjs) separately completed 556 directions on the first attempt in each of the full and compact graphics settings in Chromium.

The turns cover 346 shared points on 228 roads. Of these turns 203 needed another line and 36 used a left-of-centre offset at one or both ends. Moving traffic is paused for these independent manoeuvres. Tight bends on a single street, staggered intersections, short legs, continuous trips and other body sizes need separate checks. The [live car switch](../tests/car-entry.cjs) includes yielding traffic, a return to the first car and entry into a moving car.

### Terrain and download cost

[Ground queries](../road-surface.js) now check only candidate causeway segments in the current 16 m east-west band. The [surface tests](../tests/road-surface.test.mjs) compare the result to exhaustive projection. The [browser benchmark](../tools/estate-ground.cjs) compares the checked out code with commit `bb98f4b`. Run `node tools/estate-ground.cjs` with the same server and browser settings. It used seven sets of 32,768 points distributed across the map, roads, four crossings and their surroundings. Heights matched exactly. In alternating runs after two warmups, median time over nine runs of ten sweeps of the mixed road points fell from 13.2 to 10.2 ms in Chromium and 16 to 13 ms in WebKit. These timings measure the height lookup alone after the other tests finished. A separate run during the full suite showed much smaller gains on mixed roads, with virtually no change in WebKit.

The app and shared module grew by 2,461 bytes to 3,112,986 bytes gzipped. The world stayed at 841,318 bytes gzipped. The path and sign use existing materials and a small locally drawn panel. The full 1,032 × 632 view from (−301.9, −680) looking towards the directory at 326° took 510 draw calls and 1,972,392 triangles including the surroundings and shadows.

## Driving clearances and the lake crossing

The [sedan survey](../tools/estate-driving.cjs) found 23 blocked samples on four roads. After these changes both desktop Chromium and compact touch WebKit found a clear position at all 87,869 stations. At 3,199 stations the driver needs to steer away from the centre. Moving traffic is paused for this check.

| Street | Initially blocked samples | What changed |
| --- | ---: | --- |
| [13, 山泉居](shan-climb-parking.md#passing-the-opposing-row-on-road-13) | 6 | The blue SUV moved uphill one stall to open the bend. |
| [21, 祈福大道 crossover](hujing-evidence.md#祈福大道-through-the-median) | 1 | Eight parked vehicles moved along the same rows, clearing the entrances to 21 and 619. |
| [603, hospital return](hospital-601.md#clearance-on-the-return-along-603) | 2 | Three trees moved behind the bay ends. |
| [717, 烧烤园 bridge](lake-garden-entry.md#driving-across-the-island-bridge) | 14 | Collision checks distinguish the raised deck from the water below it. |

The [海晴居 checkpoint](haiqing-checkpoint.md#barrier-approaches), [天湖居 fountain](tianhu.md#roundabout-signs-and-the-island-walk) and [康怡雅园 exit](kornville-pool.md#orange-cabinet-beside-the-outbound-drive) also have new details and local driving checks. Relative positions use historical photos. Exact dimensions and current gate operation remain uncertain.

With the local index installed, set `RIDE_URL` to the source server and `CHROMIUM_PATH` to the browser. Run `node tools/estate-driving.cjs` and repeat with `WEBKIT=1`. The check covers all 241 eligible streets wholly inside Qifu, sampling every 75 cm except the first and last two metres. It tries the mapped tangent at the centre, then 30 cm lateral increments. It does not prove that consecutive positions join with a feasible steering angle, that every junction is passable or that a longer vehicle fits. The [bridge drive](../tests/lake-drive.cjs) uses actual controls for the complete return journey.

The [water benchmark](../tools/estate-water.mjs) checks the same 87,869 centre points against all 90 water polygons. It alternates the linear lookup and the 96 m spatial grid. After four warmups the medians over 15 runs were 15.15 and 1.25 ms respectively for the full set. This measures only polygon containment in Node. The [shoreline tests](../tests/water-roads.test.mjs) include polygon holes, vertices, nearby offsets and grid boundaries. The app and shared chunk grew by 2,384 bytes gzipped to 3,109,223. World data stayed at 841,318 bytes gzipped.

## From parking bays to service streets

* [Switch cars in 海晴居](car-entry.md). Check that passing traffic yields, that an earlier car is still there when you return, and that taking over a moving car preserves its speed.
* Reverse out at the [祈福大道 palm island](avenue-approach.md#reversing-out-of-the-eastern-bays), then check the [祈福天湖一街 service road](horizon-fence.md#driving-out-between-2座-and-3座) past 3座.
* Leave the [8座 forecourt](yihu-east.md#pulling-out-east-of-8座) and the [two shop bays](yihu-shops.md#parking-at-the-west-end) on 倚湖路. The car, lamp, scooter and bin offsets are estimates based on May 2017 street photos.

The [driving checks and rendering measurements](car-entry.md#cost-and-verification) cover 8,490 ground-level parking spaces and complete departures from the five tightest bays. Separately, both profiles completed all 556 on-foot road directions without retries.

## From the villa gardens to the lake

* Walk from 豪景西路 through the [garden gate on 环湖西路](lakeview-verge.md). The game holds the gate open for the crossing. The 2017 street view shows it apparently shut.
* Cross to the [seven grass-grid parking spaces](lake-recreation.md#环湖西路-parking-and-walk) and continue between the parked cars to the circular walk and promenade. The 759.32 m check also covers the verge in both directions.
* Look back from the [short landing at the marina](lake-recreation.md#across-the-short-landing). The bank now stays behind the wall. Check the deck, end stop and side rails in daylight and rain.
* Southwest of the lake, follow the [red footpath from 康怡雅园 towards 晓峰园](kornville-island.md#the-public-walk-south-to-晓峰园). The 577.69 m check covers the landing at path 475 and the turn past the cabin and hydrant.

Full and compact each completed all 556 road directions without retries. The app and shared module grew by 6,075 bytes gzipped, from 3,094,050 to 3,100,125. World data stayed at 841,318 bytes gzipped. [Architectural trim checks](render-submissions.md#close-architectural-trim) compare 16 views per profile with the new visibility checks enabled and disabled.

## From the school perimeter into the gardens

* At [祈福新邨学校](estates-track.md), enter from 晋福路, run a lap and reach the closed gate beside the courts. On [绿怡南路](fuyi-school.md), the public walk follows the fence west to the bike parking and the pavement beside the shops. These two walks cover 1,109.13 m and 498.11 m.
* Continue past the [shop at 千色园](cuiyi-walk.md#between-walk-579-and-the-千色园-shop). The five scooters stand clear of the route past the new parking lines on 绿怡十一街.
* At [康怡雅园](kornville-e-lane.md), follow the eastern end of lane 1101 to the fence facing 福怡路. Check the corner lamp and return between the palms.
* Walk through [B区 from 十三街 to 十七街](bqu-walk.md). The three short garden walks have a bilingual place label. Look for the alternating openings in the hedges at the road crossings.

The full and compact builds completed all 556 road directions each. The app and shared module together grew from 3,089,518 to 3,094,050 bytes gzipped. World data held at 841,318 bytes gzipped. In the [view from the courts](../index.html#survey/-654/22/93/-27/60/39), full rendering rose from 1,739 calls and 8,380,364 triangles to 1,744 calls and 8,424,882 triangles. The narrow touch view used 649 calls and 1,539,882 triangles. These are per-frame submissions, including shadows. Open views across multiple districts remain expensive.

## Four stops from road 14 to the east side

* [At the bend of road 14](breeze-annex.md), follow the pavement to the west side of building 5406. Its occupant and street elevation remain open questions.
* At the north shore, compare the [three tiled stems, separate silver roofs and park plan](lake-north.md) with the 2017 street views. Continue west under the [red-tile shade to the northwest pool](lake-north-trail.md).
* Check the [Wonderland crescent and double arch](club-canal-lights.md) at night and in daylight. The upper walk and the canal are at different heights.
* At [半山臻品](banshan-evidence.md#north-approach-and-stepped-fountain), walk the central steps and each side of the entrance beside the nine jets. Follow the [east return to 祈福天湖一街](banshan-evidence.md#east-return-to-祈福天湖一街).

The [north-shore circuit](../tests/estate-north-trail.cjs) and [eastern circuits](../tests/estate-east.cjs) cover 418.69 m and 971.60 m respectively in Chromium and touch WebKit. See [the view across the ridge](terrain-ridge-view.md) for measurements on the eastern approach.

## From the Tianhu approach to the hillside and northern gardens

* Walk south on [祈福天湖路](tianhu.md#from-the-marker-to-the-circle) from the cream name stone on 687, pass the four palms and continue around the fountain on 240 to 天湖一街. The single road approximates a divided approach.
* Take the garden path around 半山臻品 1栋 through the [east shelter](banshan-evidence.md#east-shelter-on-the-walk-around-1栋). The launch photograph helps identify the column and beam finishes. The lower flights and fountain still need a closer survey.
* Enter [活力花园二期](huoli2-court.md) from the west drive and follow either of the paths between the two towers. The blue surface stays flush pending a ground-level view.
* The [rendering comparison](render-submissions.md#continuous-grid-traversal) includes the school, housing, lake edge and east approach in both profiles.

## Garden entrances and side paths

* From 七街 turn onto [绿怡花园六街](garden-sixth.md) via 644. Check the covered side yards, red veranda and the arch. Both graphics modes and the walking floor now agree at all 208 garden driveways.
* Walk the [four C区 passages](cqu-links.md) from 福华一街 to 六街 past the bins and globe lamps. A continuation south remains unconfirmed.
* Turn off 康怡径 opposite 康怡六街 onto the [short garden path](kangyi-oval-walk.md). The trail fades at the lawn between the blocks.
* On [湖景径](equ-lake-ends.md) follow seven beds, ten trees and five parked cars past four terrace openings on 682. A [second view of 681](equ-lake-ends.md#a-second-angle-on-the-681-court) supports an unnamed building between the wings. Its use and height remain uncertain.

## Two residential checkpoints and the shaded streets

* Enter [海晴居](haiqing-checkpoint.md) on 454 and return on 456. The white booth, raised arms and curled gate leaves sit beside the split drive.
* At the south end of 祈福天湖一街 follow 241 to [the crossing on 242](horizon-checkpoint.md). The booth sits on the verge so the existing road stays open.
* From the north arm of [康怡雅园’s circle](kornville-ring.md), turn across the double yellow bands. The full width of the planted island remains uncertain.
* Walk along [青怡二街 and 三街](qingyi-lanes.md#shade-on-二街-and-三街). The two shaded paths connect all 39 address walks with 青怡路.

## Four approaches away from the main roads

* Walk from [绿怡东路 through 绿怡八街](luyi-eight.md). The shaded parking side and the narrow entrance at the bend have continuous approaches to all 40 gates.
* Follow the [康怡居 approach](kangyi-approach.md) from 青怡路 along 617. Return from the fountain on 618 past the second row of parking spaces.
* At 湖畔豪庭 take the [arched passages](hupan-passages.md) from 715 and 719 to the interior gardens. The four paths have matching tile finishes on mobile and desktop.
* From 688, pass the pool and head east across the lawn to the [tennis court](ridge-tennis.md). The court outline is visible in the aerials. Access rules and the narrow structure to its east remain unverified.

## Details from the two sets of street photographs

* At the [5,6 stop on 福怡路](fuyi-school.md), look along the red bands and flowering fence to the second boarding gap.
* At [祈福迎风中街](breeze-plate.md), the post folds toward the viewer below the four dark grooves in its collar.
* Below the [Wonderland terrace](club-canal-lights.md), the blue and gold fittings follow the curved bank under the globe lights.
* From the [office tower](office-bank.md#the-glass-doors-below-the-sign), follow the canopy past the paired ring pulls on the glass doors to the convention crossing.

## From the west villas to the lake and the east shops

* Follow 1093 and 1094 through [康怡雅园](kornville-wings.md). The upper rooms turn in groups on both sides of 1100. A pale roof breaks up the red line east of the junction.
* At [青怡居](qingyi-circle.md#the-two-planted-borders), walk in from 78 and take the inside path around road 68. Three breaks in the planted border lead to the kettle basin.
* At 331, cross 环湖南路 to the [south park gate](lake-sail-gate.md). From the four piers, follow the path past the [two-tier fountain](lake-sail-fountain.md) to the twin sails. The east branch remains open.
* On [名望天下’s garage approach](mingwang-ramp.md), road 616, the foot of the shopping terrace is clear again. The two groups of angled parking now flank the 5座 lobby approach farther west.
* The [school court walk](court-sideline.md) restores the leaf cover along the hedge between the practice courts and classroom windows.

## Four entrances and side paths

* On 学院路, pass [booth 28](college-gates.md#booth-28-and-the-first-two-cars) and turn west on foot from 192 into 630. The lowered hedge reveals the second parasol. The covered car is beyond 635.
* Follow 644 to 638 and look north between the four villas on [绿怡花园七街](garden-seventh-covers.md). The different roof levels are easiest to see from above the street.
* Turn off 湖景路 at [湖景十五街](hujing-fifteen.md), road 669. Look for the enamel plate, the sloping wall and the bicycle behind the two blue bins.
* Walk the [康怡五街 garden path](kangyi-fifth.md) north of 488. The curved paving links the existing approaches to 977 and 979. The joins under the trees are estimates.

## Source outlines and the visible streets

The [月明轩 roof](yueming-annex.md) recovered a missing building. Another pass covered all 66 original outlines inside the estate that still lacked a roof overlap at that point.

* [湖景居](hujing-openings.md) accounts for 35. Five groves and two courts were missing from mobile. Four outlines now match [the shop at 二十六街](hujing-shop.md).
* [A区 and C区](ac-unmatched.md) account for 11. A paved passage and planted lawn meet 福祥二街.
* [E区](equ-unmatched.md) accounts for 12. Two now match the existing louvred block in the index.
* [康怡雅园](kangyi-unmatched.md) accounts for six, including three across existing streets.
* [市广路站](shiguanglu.md) accounts for two. Records 35 and 37 are the dedicated street entrances B and C.

The two recovered roof matches account for six original outlines. The remaining 60 are still listed as unmatched. Many fall on walks and green space or belong to dedicated station models.

## From the hill gardens to the south side

| Route | Walk or drive to check | Remaining uncertainty |
| --- | --- | --- |
| [半山臻品](banshan-evidence.md#from-福宁路-to-the-three-entrance-doors) | Leave 福宁路, pass the swans, cross both terraces and follow the paths to the three numbered doors. | Imagery confirms the branches. The door positions and sculpture design are estimates. |
| [祈福名家幼儿园](mingjia-evidence.md#road-to-entrance-on-mobile) | Walk from the west apron up to the entrance bay. Both profiles retain two open courts. | The entrance elevation is photographed. Its compass direction remains uncertain. |
| [名望天下](mingwang.md#walk-from-the-south-entrance-to-the-rear-lane) | Walk from 616 up the steps, through the retail level to 615 and back. Cars stay off both stairways. | The 2024 plan gives plaza and court outlines. Stair dimensions follow the game terrain. |
| [Garden walk 579](cuiyi-walk.md#two-raised-surfaces) | Cross the screened landing, try both branches and continue to 绿怡东路. | The low screens appear in 2017 views. Their current condition is unclear. |
| [康怡居 447](kangyi-arc.md) and [619](kangyi-pool.md) | Turn off 617, circle the fountain between the two parking arcs and pass the fenced pool to the east. | The southern walk, roof position and fence spacing are estimated. |
| [福怡路 and 湖景一街](fuyi-island.md) | Follow the chevrons around 648 beside the fire station. | Dated views show planting. The paved margin remains wider in the game. |
| [湖畔豪庭, path 716](hupan.md#three-gardens-south-of-path-716) | Look over the three gardens south of the crossing from 环湖西路. A slatted pergola and twin shade panels distinguish the two blue pools. | The 2022 flight shows the layout. The exact steps and heights are estimates. |

### 祈福缤纷世界 and 月明轩

* [Gate 3 to 活力花园二期](huoli-layout.md) runs 237 m out and back via the bank steps and scooter parking. The opening is passable. The available views do not confirm zebra markings here.
* North of Gate 3, the [潮流服饰 stair](wonderland-crossing.md) has two walkable flights and a pavement around the planters. The independent 布多斯 sign belongs farther along 家兴五街.
* The [Wonder Park walk](wonderland-east.md) runs 851 m from the south drop-off to the eastern doors and back to 福华路 for a 52 m drive. The café names follow the 2019 view. The eastern shop changed by 2021.
* The [clubhouse pavement](wonderland-bridges.md#from-the-bridge-to-the-clock) connects the bridge island, B1 frontage and the clock entrance. The outdoor stair previously estimated here has been removed. Upper floors remain scenery.

* At [Gate 3 on 学院路](wonderland-west.md), follow the two walking lines through the bridge, turn toward the parking entrance and return past the arches. Above the bridge, check the [paired northwest panels](wonderland-model.md) in both profiles.
* At the [north entrance](wonderland-front.md), cross to both coach bays. At the [鸿福路 court](estate-north-gaps.md), follow the restaurant return to the parking turn. Both runs use the same street scene.
* Follow [the four central 月明轩 buildings](yueming-evidence.md) around the pond. At street level the garden rails and slatted shades now appear on mobile.

[The covered passage in 祈福缤纷世界](wonderland-crossing.md) remains an open item. Footage and dated addresses put 美心西饼 on the canopy corner. A gap in the filmed walk leaves the floor and connection to the street unresolved.

[The mobile geometry check](compact-sightlines.md#garden-posts-and-the-eastern-paths) compares shared rail ends, download size and street selection.

## Residential corners and the southern waterfront

| Route | In the game | Evidence limit |
| --- | --- | --- |
| [湖景一街, road 647](lakeview-south.md) | Walk between the two planted strips, then return through either opening. The south apron replaces four sections of raised kerb and their drains. | The 2025 aerial resolves the front row. The route ends before the rear court. |
| [康怡雅园, roads 1097 and 1104](kangyi-pad.md) | Approach the pale rim from the south, then walk around the east side towards row J. | Three aerials show the outline. The height is estimated and the use is unknown. |
| [绿怡东路, roads 577 and 580](cuiyi-walk.md#west-kerb-of-绿怡东路-at-577) | Look south of the garden walk for the covered saloon, pale car and bay dividers. | The cars illustrate the May 2017 view. The rest of the kerb still needs a wider survey. |

[Distance checks](compact-sightlines.md#selecting-nearby-objects-on-the-move) cover both the orbit view and the moving street camera after the additions.

## The roundabout and the west fire gate

* Follow the [avenue approach](avenue-approach.md) to [roundabout 119](avenue-circle.md). A belt of 48 palms, signs and clipped beds now mark the island. The tree count and spacing are estimates.
* At road 20 opposite the 迎风阁 entrance on road 14, follow either track across the [yellow fire lane](breeze-fire.md). The bench has been removed. The 2017 views show the no-entry disc and two gold crests on the closed gate.

The [survey](estate-survey.md#inside-祈福新邨) now includes the historical fever clinic and seven lake buildings already visible in the game. Seven of these eight roofs fit wholly within the boundary. The cabin near road 620 appears only in **Whole map**.

## From 福华路 to the wooded bend

| Approach | What changed | Outstanding evidence |
| --- | --- | --- |
| [Road 688](ridge-court.md) | Two wings, two covered entries, three water outlines, garden paths and turning circle | Heights, use and present access remain uncertain. |
| [C区 on 福华路](fuhua-courts.md) | Three distinct screens between tiled gables, including paired condenser fans | Street views date to May 2017. |
| [绿怡花园一街](estate-green-gaps.md#绿怡花园一街-and-the-southeast-gate) | Corner desk, lamp, speed sign, curved kerb and hedge | The May 2022 flight shows the tree belt. It obscures the furniture. |
| [市广路 at 耀福街](yaofu-corner.md) | Walkable return beside the blue and pale work panels | The barrier arrangement follows the December 2022 cameras. |

## Five walks beyond the main entrances

| Walk | Changes and evidence limits |
| --- | --- |
| [祈福医院 north parking](hospital-601.md) | Walk from 601 to 603 around the planted strip. The hospital plan and 2019 cameras support the connection. Current access remains uncertain. |
| [环湖南路 to 713](lake-gallery.md) | Pass between two groups of parked cars and under the ribbed cover beside 老朋茶餐厅. Two landward rail panels now open onto the promenade. The last few metres under the trees are inferred. |
| [倚云居 behind booth 129](yiyun-street.md) | The sloping walk continues 64 m towards 6栋. The alignment across the gap between cameras is approximate. |
| [康怡雅园 1093 and 1094](kangyi-villas-evidence.md) | Walk from the northern lanes through 1100. The raised canopy reuses 74 trees. Individual trunk positions are estimated. |
| [Kindergarten western arcade](kindergarten.md) | Walk between the easels and the awards podium towards the boarding wing. The school photographs show the fittings. Their positions are approximate. |

## 迎风阁 and 祈福集团中心 · three street photos

| Photo | In-game view | What the evidence supports |
| --- | --- | --- |
| 1 | [Gold grille on the south walk](../index.html#survey/-1105/372.97/89/0/39/1.57) | [Two garden entrances](breeze-fence.md) share the diamond motif. The individual panel is uncertain. |
| 2 | [祈福迎风中街](../index.html#survey/-1106.68/354.7/113/31/47/1.21) | [The two 晋景路 arrows](breeze-plate.md) follow the photograph. The post sits among the palms based on the roofline behind them. |
| 3 | [West elevation at night](../index.html?time=night#survey/590/-897/41/30/71/1.7) | The [tower](office.md) above the [bank and four signals](office-bank.md) matches two dated street views. The night colours come from the photograph. |

Walk east across the zebra by the 迎风阁 shuttle shelter, then turn right. The sign and south gate are on the same pavement. At the other end of the estate, follow the bank canopy south and turn left to reach the crossing outside 祈福会展中心. These are two local walks in the connected world.

## Wonderland, 绿怡居, 福怡路 and 迎风阁 · four earlier photos

| Photo | In-game view | Evidence and remaining gaps |
| --- | --- | --- |
| 1 | [Wonderland from the east bank](../index.html?time=night#survey/775/-789/267/-5/64/7.2) | [Canal and club](water-club.md) with a night lighting reference. Camera height and fittings are estimated. |
| 2 | [青怡路](../index.html#survey/-310/91/163/-5/45/1.75) and [蝶舞十街](../index.html#survey/-241.68/93.2/180/-7/53/1.76) | [Both hydrants](qingyi-junction.md) appear in 2017 panoramas. The exact photo location is open. |
| 3 | [福怡路 crossing](../index.html#survey/-478/77/273/0/49/1.69) | [Trackside stop](fuyi-school.md) with two signs. The small text is unresolved. |
| 4 | [迎风阁](../index.html#survey/-1116.3/351.4/89/22/66/1.58) | [Likely tower group](breeze-photo.md) based on the roof frames and palm beds. The exact bay is estimated. |

## Short walks at three boarding areas

* At [迎风阁](breeze-street.md), walk behind the shelter, pass the hydrant near the pool and return on the road side past the hooded bin. The May 2017 photographs support the fittings. This hydrant has a different setting from the contributed photo of the overflowing hydrant.
* At [福怡路](fuyi-school.md), take the brick path skirting the track and try both links to the beige pavement. Three palms stand behind the parked cars. Small shelter lettering remains unreadable.
* Follow lane 1098 through the [K/L turn](kornville-court.md#behind-5号站-at-the-kl-lane) behind the 5号站 fence. Parked vehicles are visible in the 2017 views. The turning length and vehicle positions are approximate. Keep to the villa side of the railing.

[The street walk check](../tests/estate-links.cjs) exercises these three routes and checks for sideways deflection around the new furniture, disconnection from the walker and uneven footfalls. Maximum height changes were 2.86, 6.64 and 2.25 cm per tick respectively in both Chromium and touch WebKit.

## Connected walks and street details

The table follows routes through the game. The linked notes record source dates, model coordinates and the limits of each reconstruction.

| Route | What to look for | What remains uncertain |
| --- | --- | --- |
| [Dormitories and school](rear-walk.md) | From the pink-bordered path through the colonnade to the [kindergarten court](kindergarten.md). Compare window openings, sports equipment and the art area. | The toys were photographed for an event. Their everyday placement is unknown. |
| [绿怡花园十九街](garden-north-screen.md) to [祈福食街](wonderland-food.md) | The hedge breaks at the crossings and [the street view pass](street-view-hongfu.md) covers both edges. Walk the shop side of the palm bed to Gate 6 and look behind the bus shelter. Continue to the [garage turn](estate-north-gaps.md#the-turn-beneath-鸿福路b). | Kerb transitions are fitted for walking. Store tenants and parking controls may have changed. The garage descent remains unverified. |
| [千色园](qianse-mart.md) | At the lockers, step onto the shop mat or walk past the windows to the park. | Trees conceal the last few metres of the real path. |
| [市广路站](shiguanglu.md) | Approach Exit A from the tactile strip. Compare the raised beds and landing with Exit C. | The stairs stop at the entrance. There is no surveyed underground connection. |
| [天湖居](tianhu.md) | Approach from 687 and circle the fountain on 240. | The marker is on the approach, about 2 m west of the estimated divider. Fountain operation today is unknown. |
| [迎风阁](breeze-evidence.md) and [the west checkpoint](west-checkpoint.md) | Check the north return from 20 into 14 and the directory by the club. | Six courtyard roofs, iron gate lettering and the smaller directory panels remain uncertain. |
| [湖畔豪庭](lakeview-crosswalks.md) to [环湖南路](lake-forecourt.md) | Cross to 环湖西路 and back through both gates. Follow the ring to 623 and the brick forecourt. Compare the [four broad gardens](hupan.md#four-gardens-north-of-the-east-crossing) from above. | The opening to 713 is unpaved in the game. Neither imagery nor the [northern garden sign](lake-garden-entry.md) establishes current public access. |

The [lake walk replay](../tests/estate-lake.cjs) covers 1,405 m through 59 waypoints with the same character and live traffic. On 622 take the pavement around the guard booth. On the south ring walk past the lamp at the end of 豪景西路 and around the parked cars at the sand court. Cross the brick forecourt opposite 623, follow 713 to the [covered passage](lake-gallery.md), then visit the plaza and return. Desktop Chromium and 390 × 844 WebKit completed the route with no WebGL errors. The largest height change in a 50 ms tick was 14.1 cm. This replay complements the separate traffic-free sweep of 556 directions on 278 roads per graphics setting.

The [compact measurements](compact-sightlines.md) compare the school, lake, shopping area and the long westward views from the eastern boundary. The packed application grew from 2,948,075 to 2,959,403 bytes with the same gzip settings. Both the desktop and phone builds start on the 3D camera and load the flat map only on request.

## Places to check in the game

| Area | Evidence, decisions and open questions |
| --- | --- |
| [West and northwest](estate-west.md) | The 2021 panoramas and two aerial editions place a missing row opposite the yard. Follow its pavement from 祈福教育 to 汇智职业培训. The review also covers the western checkpoint, 祈福名都, 海晴居, 山泉居 and 迎风阁. |
| [青怡居 north gate](qingyi-north-gate.md) | Four years of imagery show changes beside the pedestrian gate. Walk from 十街 to the booth, shelter and crossing. Cars stay on 鸿福路. |
| [North and east](estate-northeast.md) | The new booth, umbrella, two-wheel parking and street plates face the Culture Club at 福华七街. The review includes 活力花园, 缤纷汇, 名望天下, A–D, 天湖居 and 半山臻品. Retain the known street frontage at the mall until there is evidence for the interior alley level. |
| [市广路站](shiguanglu.md) | Compare the ramp, railings, stair landings and approach to Exit C on foot from path 561. The ramp dimensions come from photographs. |
| [Central and southern districts](estate-south.md) | Compare the two villa passages, the upper roof details and the line of pools with the 2022 flight. Includes 湖景居, E区, 绿怡居, 绿怡花园, 千色园, 倚湖湾 and the lake circuit. |
| [Southwest lake walk](lake-recreation.md) | From 环湖西路, take the new level link to both branches and the pale circular court. Its use remains uncertain. |
| [湖畔豪庭](hupan.md#southern-approach-from-环湖南路) | The twin strips, lamps and end façade mark the turn from 环湖南路. Roof and garden checks use several adjacent frames, including the weathered end roof and lawn at 01:12–01:24. |
| [Estate boundary and transit](estate-edges.md) | Includes the 23 other lines touching or crossing the ring, from the divided 福怡路 to the footways and bus approaches. |
| [祈福大道](qifu-crossing.md) | The crossing, planted median and gate at 青怡六街 explain why a geometric intersection with one carriageway is insufficient evidence of a motor turn. Retain the [avenue approach](avenue-approach.md) and the [palm row](qifu-palm-row.md). |

## 蝶舞轩 and 康怡居

Starting on [绿怡南路](../index.html#survey/-456/82/180/-8/62/3), follow lane 498 south to [湖景一街](../index.html#survey/-452/856/0/-4/69/2.2). The 17 side streets are open in the model. Only four of the junctions had routing nodes. The lane now meets all 17 and both through roads. 康怡一街 also connects to the end of 青怡路. At both north and south approaches the new nodes follow the existing kerbs. The paired drain by the north mouth moves one paving section east so it clears the turn. The 83 m approach to the fire station still follows 湖景一街.

* Compare the tree belt and car rows in [the northern tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227767/427176), [the short middle streets](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227772/427176) and [the southern approach](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427176). The check covered XYZ rows 227767–227777 at zoom 19. Project east and south metre offsets from the game's WGS84 origin into Web Mercator before choosing a tile.
* The [May 2017 views of the southern entry](kangyi-first.md), [two western offsets](kangyi-ends.md), [street list](kangyi-map.md) and [northern garden fronts](diewu-west.md) constrain the lane. The new links follow existing street ends within 11 cm of the parent line. Foliage hides many paths. This is an inference about continuity in the game, not confirmation of public access today. Keep the [fenced eastern ends](kangyi-streets.md) in place.
* Tests exercise both directions of each turn in the live and saved road graphs. The desktop and phone walk follows the entire lane, turns 9 m into each side street, comes back to the lane and continues onto 湖景一街. No vehicle permissions changed.

## Southwest and less visible links

* **康怡雅园** has the largest concentration of private lanes without nearby imagery. Compare the [gate sightline from 福怡路](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705031015217909B&from=PC), [turning court](kornville-court.md), [blue-grey inset beside 1104](kornville-inset.md), [pool](kornville-pool.md) and [north boundary](kornville-north.md). The tree belt, parked vehicles and utility tower are useful alignment points. Keep the current garden divisions and closed boundaries. Interior lane finishes and gate positions behind the walls are uncertain.
* **月明轩, 倚云居 and 半山会所** share road 20. The [月明轩 stop](yue-stop.md), [gate and fire access](yiyun-street.md) and [two club bays](club-street.md) fit the trees, vehicle gaps, white towers and splitter in the May 2017 run. The [gate approach](https://map.baidu.com/@12615401.2,2610669.81,19z#panoid=09004800011705031025048559B&panotype=street&heading=241&pitch=-6) and [next opening](https://map.baidu.com/@12615374.73,2610725.04,19z#panoid=09004800011705031025142109B&panotype=street&heading=250&pitch=-5) have different foregrounds. Keep the two openings distinct. The reported local camera offset of up to 7 m makes a further shift to the gate or ramps speculative.
* The [public account archive](wechat-sources.md#祈福新邨-and-祈福新闻中心) helps identify local publishers. Public searches did not resolve conditions in the gated courts. Do not infer contemporary gate operation from old photos, property marketing or a nearby station listing.

## Paths behind the garden walls

* Cross from [绿怡五街 to 千色园](estate-green-gaps.md#the-side-entrance-opposite-fifth-street) at the pedestrian plate, then follow the tiles north to the [shelter](qianse-rest.md) or south to the cascade. Look back at the [planted corners on Fifth and Sixth](luyi-six.md). The alignment under the trees is estimated.
* Follow [path 575](cuiyi-flanks.md) between the two apartment courts to 绿怡东路. The [青怡居 fountain](qingyi-circle.md) has a warning board and raised bronze details visible from the track. The date of the warning board remains uncertain.
* In [E区](equ-belts.md), walk from 翠湖二十二路 through the pair of pale gateposts to 福荫路. Trees on 674 and 682 follow the aerial canopies. The 2017 gate views do not establish present vehicle access.

## Route inventory

Each of the 278 lines wholly inside the ring is counted once, by midpoint. Each of the 4,662 assembled roofs wholly inside is grouped by centroid. Where game zones overlap, the first matching zone in map order wins. A zero can mean that the entrance road runs along the boundary. The northeast review also counts streets overlapping an area, so its figures need not equal the midpoint counts here.

The two gap columns flag roofs without a reviewed Baidu camera within 45 m and roads without one within 14 m. The 19,493 archived camera records include different dates and adjacent angles. Proximity alone cannot establish visibility. The estate has 945 roof gaps and 56 road gaps. The [second pass](estate-gap-review.md) covers the earlier 940 roof gaps and all 56 road gaps. The five later gaps are [two wings facing road 688](ridge-court.md), [a low roof by road 1112](yueming-annex.md), [a building outside the bend of road 14](breeze-annex.md) and [a south-bank shelter beside path 713](../index.html#survey/423.998/823.057/71.352/8.625/68/2.37). See the [complete ID list](estate-gap-ids.md). The original map and street photographs stay out of the game bundle.

| Area | Roofs | Roof gaps | Lines | Road and path IDs | Line gaps |
| --- | ---: | ---: | ---: | --- | --- |
| 康怡雅园 | 222 | 187 | 18 | 453, 475–477, 1093–1106 | 453, 1093–1106 |
| 海晴居 | 77 | 16 | 22 | 454–474, 478 | — |
| 山泉居 | 47 | 8 | 4 | 12–13, 15, 22 | — |
| 活力花园 | 12 | 5 | 0 | — | — |
| 青怡居 | 166 | 105 | 8 | 68, 77–78, 90, 92, 479, 573–574 | 68, 77, 90, 573–574 |
| 康怡居 | 163 | 110 | 26 | 21, 85, 253, 447, 480–498, 617–619 | 253, 447, 482–484, 486–489, 491–493, 495–497, 617–618 |
| 湖景居 | 376 | 153 | 22 | 16, 650, 652–671 | — |
| 祈福缤纷汇 | 25 | 7 | 0 | — | — |
| A区 | 1035 | 0 | 5 | 672, 689–692 | — |
| C区 | 590 | 30 | 9 | 263, 684–686, 693–697 | — |
| B区 | 738 | 0 | 9 | 251, 258–259, 261, 699–703 | — |
| D区 | 266 | 0 | 5 | 704, 706–709 | — |
| 天湖居 | 13 | 0 | 1 | 241 | — |
| 湖畔豪庭 | 83 | 1 | 5 | 10, 715–716, 719–720 | — |
| 倚湖湾 | 30 | 0 | 5 | 5, 19, 330–331, 623 | — |
| 祈福·半山臻品 | 3 | 1 | 0 | — | — |
| 祈福名都 | 11 | 2 | 0 | — | — |
| 绿怡花园 | 136 | 54 | 19 | 626–644 | 638, 644 |
| 倚云居 | 6 | 0 | 0 | — | — |
| 迎风阁 | 8 | 6 | 1 | 14 | — |
| 绿怡居 | 424 | 187 | 21 | 575–580, 585–599 | — |
| 祈福·名望天下 | 5 | 2 | 1 | 616 | 616 |
| E区 | 66 | 10 | 11 | 651, 673–682 | 674, 681–682 |
| 活力花园二期 | 2 | 0 | 0 | — | — |
| Other estate ground | 158 | 61 | 86 | 4, 6–9, 11, 17–18, 20, 48, 67, 119–120, 174, 192, 240, 243, 245–246, 267–268, 282, 332–333, 408–409, 435–437, 439–440, 538, 568–571, 581–584, 600–615, 620–622, 624–625, 645–648, 683, 698, 705, 713–714, 717–718, 721–724, 727, 1049, 1107–1114 | 408, 439, 581–584, 713–714, 1107–1108, 1110, 1112–1113 |

The additional boundary lines are 191, 224, 230, 242, 280, 286, 318, 320–321, 327, 449–450, 536, 561, 567, 649, 687–688, 725–726, 801, 803 and 838. Only 688 has no nearby reviewed camera.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Links lead to source material held by the respective publishers.

## Repeating the route checks

Generate a fresh [local survey](estate-survey.md) after a road or footprint edit. From the project root, with a local server in `RIDE_URL` and Playwright available, run the following checks.

```sh
node tools/compact-map.mjs --check
node --test tests/kangyi-ends.test.mjs tests/qingyi-junction.test.mjs tests/routing.test.mjs
QUALITY=compact node tools/estate-rides.cjs > /tmp/estate-compact.json
QUALITY=full node tools/estate-rides.cjs > /tmp/estate-full.json
for area in links circle shore west bank park club; do
  node tests/estate-"$area".cjs
  WEBKIT=1 node tests/estate-"$area".cjs
done
```

Both profiles completed all 556 pedestrian directions without retries in the static obstacle check. The crossing windows and permitted vehicle directions are covered [separately](estate-edges.md#repeating-the-checks). The western turn test reached 湖景一街 in one scene in both browsers. The largest single height change on that route was 2.4 cm. Route lengths for all 380 ordered pairs of map destinations match the independent shortest-distance calculation. The aggregate length fell by about 6.04 km. This figure sums different trips, many on the same streets.

## Walking from a saved view

[The placement audit](../tests/survey-walk.cjs) tested 1,229 distinct guide camera bookmarks inside the estate with eyes up to 8 m above ground. Full Chromium and compact touch WebKit returned the same results. These are start positions checked against static obstacles, water and deck boundaries. Only selected routes had end-to-end walks. A named entrance pin at the target can still take precedence.

| Where Walk can start | Views |
| --- | ---: |
| At the camera coordinates | 1,119 |
| Within four metres, clear of the obstruction | 99 |
| On the [east canal bank](club-canal-lights.md#walk-from-the-night-view) | 6 |
| On the [public side of villa and pool fences](kangyi-foot.md) | 5 |
| Without a checked position | 0 |

Follow the [kettle fountain track](qingyi-circle.md) through all three hedge openings. The six views here start on the original sightlines. The [north shore shelter](lake-north-trail.md), [绿怡居 seats](luyi-lawns.md), [十街 entrance](qingyi-grade.md) and [山泉九街 canopy](shan-sashes.md) also start in place. At the [六街 patio](qingyi-garden-bed.md), the walker stands on the grass beside the planting. The four villa views and the pool use the outside pavement. These placements are estimates from the fitted geometry.

Run `node tests/estate-kettle.cjs` with and without `WEBKIT=1` and `node tests/kangyi-foot.cjs` for the longer walks. [Five short returns](../tests/lawn-walk.cjs) run in both browsers. Use `node tests/lawn-walk.cjs` for 绿怡居, `SHADE=1` for the lakeside and `WALK=sixth`, `WALK=tenth` or `WALK=ninth` for the remaining three. [The two avenue shelters](luyi-stops.md#576-and-the-two-shelters) have separate clearance checks.

For a continuous check, run `node tests/street-return.cjs` and repeat with `WEBKIT=1`. Start a drive on the hillside, exit to the aerial view, walk back beside the same car and pan towards Gate 5. Walking from the target now lands 1.5 m away on the selected street. The separate school shortcut remains available over the campus. The [west stands](school-garage.md#keeping-the-right-floor-at-the-west-stands) and the garage retain their separate floors on an unchanged aerial return.

The shelter, path, landing and stair changes together add 1,667 bytes to the gzipped JavaScript bundle and shared chunk compared with f021d43. The gzipped world data remains 841,318 bytes. The standalone ride is 33,292,314 bytes. [The loading comparison](qingyi-grade.md#following-the-entrance-paving-on-foot) covers the paving search, and [the garden comparison](qingyi-garden-bed.md#walking-from-the-lawn-view) counts visible triangles separately.

## Car switches and street approaches

The [vehicle checks](car-entry.md#picking-the-visible-car) cover car swaps in 海晴居, fitted covers and branch clearance. In the same build the [E区 gate](equ-belts.md#at-the-threshold-of-翠湖二十二路) connects the footpath to both adjoining streets, [活力花园二期](huoli-layout.md) has a detailed water station on the gate walk and [the two south façades at 缤纷汇](wonderland-balconies.md#south-fronts-of-24座-and-25座) follow the paired balconies above the shops. Their notes distinguish observed details from estimated dimensions and tower identities.

Including the new views, the placement audit found 1,232 low cameras in both browsers. Of these, 1,122 landed exactly, 99 moved to a nearby walkable spot, six to the bank and five to the public side. No unsafe or unclassified positions remained. The JavaScript bundle and shared chunk grew by 1,835 bytes gzipped relative to 8b52ee6. Gzipped world data held at 841,318 bytes. The offline ride is 33,300,602 bytes.

## Apartment steps and the E区 gate return

[Huoli’s apartment landing](huoli-layout.md#apartment-landing-beside-the-gate) now has a continuous route up the three steps. [Three angles at E区](equ-screen.md) distinguish a red screen from the foliage above it. At [Wonderland](wonderland-food.md) the hoop openings stay clear with 4,980 fewer vertices. The [tree comparison](car-entry.md#reusing-tree-rows-within-a-tile) checks changed rows on the school drive.

With the three added street views the placement audit checked 1,235 bookmarks on desktop and touch. Both placed 1,125 exactly, offset 99, moved six to the bank and kept five on the public side. Neither found unsafe or unclassified positions. The compressed bundle including its shared chunk grew by 1,079 bytes from 16dc4f1. World data stayed unchanged.

## Four street approaches

| Area | Follow on foot | Evidence and limits |
| --- | --- | --- |
| [绿怡东路](cuiyi-walk.md#the-two-clipped-rows-flanking-walk-577) | Walk from the covered car onto 577, then return past the second condenser wall. | Two May 2017 views show exposed stems. Spacing and height are estimates. |
| [山泉居](shan-steps.md) | Cut across the lawn at the northern fork between roads 12 and 15. | The stones are visible in adjacent May 2017 views. Count and the far landing are inferred. |
| [遇见湘](estate-north-gaps.md#遇见湘-on-the-west-return) | Walk past the restaurant display to the garage opening. | The November 2019 frontage is represented in straight sections. Current tenancy is unverified. |
| [环湖南路](lake-ring-bays.md) | Walk from the parking sign to 714, return behind the bays and drive out onto road 5. | The photographed blue bins replace a generated pair. A temporary chain is omitted for access. |

The four separate walks covered 68.74, 18.38, 106.78 and 52.22 m respectively in Chromium and touch WebKit. The [placement check](../tests/survey-walk.cjs) returned 1,239 positions in each profile, including 1,129 exact placements, 99 offsets, six bank returns and five public-side returns. The app and shared chunk together grew by 1,268 bytes gzipped from 5df9bc2. The offline file is 33,312,194 bytes.

## The road 14 pavement, kindergarten verge and pearl fountain

* [Road 14](breeze-annex.md#the-west-pavement) now reaches the west paving without a grass gap. On the 61.14 m route the maximum step fell from 18.6 cm to 7 cm. The annex tenant remains unknown.
* [Mingjia Kindergarten](mingjia-evidence.md#locating-the-entrance-on-the-west-return) initially had separate checks for the north steps and south viewpoint. The next pass follows the connecting pavement.
* [Kornville](kornville-ring.md#looking-across-the-basins-from-the-yellow-bands) has a lighter fountain mesh and small fixed water arcs. The test route followed 453 on foot for 243.74 m. The drive through eight checkpoints covered 117.05 m.

Both profiles passed 329 distinct departures and 1,242 placement checks. Of these placements 1,132 were exact, 99 offset, six on the bank and five on the public side. [Shadow comparisons](car-entry.md#shadow-draws-at-street-level) cover ten poses in each profile. The compressed application and shared chunk grew by 779 bytes relative to 86984c0. World data stayed at 841,318 bytes gzipped. The standalone file is 33,318,686 bytes.

## Mingjia to Yaofu and the station approach

* The [west entrance and fish wall](mingjia-evidence.md#the-fish-wall-above-the-bend) are now part of a continuous 512.37 m test on foot. From the north steps, visit the west doors, descend to road 268, cross the grass for a view of the mural, turn along 567 and visit the south verge before returning. The maximum height change per tick was 20.91 cm at the edge of the southern pavement.
* At the [Yaofu checkpoint](yaofu.md#beneath-the-福宁路-checkpoint), both lanes and the crossing clear the new kerbs. A separate 33 m drive through the gate ended with an exit on foot.
* At [Shiguanglu Exit A](shiguanglu.md), three lamps follow the hotel approach. The lamps clear a 114 m walk on both profiles. Joining adjacent panels removed 83 paving quads.

Desktop Chromium and touch WebKit each checked 1,244 viewpoint placements. Of these, 1,134 were exact, 99 offset, six on a bank and five on the public side. The packed game and shared JavaScript grew by 1,488 bytes gzipped. Compressed world data stayed at 841,318 bytes. Both offline profiles passed the two-car switch.

## Green Garden, Qingyi and the south lake

* [Green Garden Seventh Street](estate-green-gaps.md) has six top-floor shades inferred from adjacent frames of the May 2022 flight. The 277.5 m loop included the approaches from Sixth Street.
* [The Qingyi fountain](estate-west-gaps.md#metalwork-on-the-centre-island) has raised cup trim and spout studs. Its revised mesh saves 72 triangles.
* [Road 714](estate-southern-gaps.md) has a revised western marker and parking symbol. The game had placed a fishing stool on this paved entrance at (277.41, 860.35). The fictional discovery now sits at (381.05, 800.82) on the twin sails terrace, with its original identifier and radius. Starting at [the promenade](../index.html#bike/384/855/0), a continuous walk to (384, 800.17) unlocked it in both browsers.

[Walking contacts](car-entry.md#walking-up-to-a-car) matched the previous implementation in both profiles. Each completed 329 distinct departures and 1,245 viewpoint placements, including 1,135 exact, 99 offset, six bank and five public-side positions. Both offline builds passed the two-car check. Packed JavaScript grew by 572 bytes gzipped, including the shared module. The world download was unchanged.

## Street scenes and three pedestrian approaches

* At [鸿福路B](estate-north-gaps.md), nine striped spans follow the curve into the garage. The 106.52 m walk rounds the end of the divider.
* At [康怡居](estate-kangyi-gaps.md), shortening the southern entrance rail reopened the pool walk. Desktop and touch each covered 86.59 m on foot and 317.88 m through both gates by car.
* At [C区](estate-east-gaps.md), the 232.2 m walk on 福华路 passes the grille recess, leaf forms and condenser crossbar on the two end walls. The three district changes together add 104 triangles.

The fictional street scenes have different seeded layouts on desktop and mobile. On 福怡路 a basin, stools and clay pots occupied planted beds. Other items sat among cars on 青怡路, 青怡六街 and 环湖南路. Eleven original positions across both profiles now have alternate placements, selected after the journal assigns IDs and collection radii. The corrected scenes use the local walking surface. The fittings and their positions are game details.

[The browser audit](../tests/estate-finds.cjs) checks all 157 scene centres against buildings, planted beds, parking, walls and street obstacles, including the empty bays of the northern and eastern Qingyi arms. It also compares discovery order at road samples and scene centres. The [128 m grid](../discovery-roads.js) includes each district outline and its label radius. Crossing a cell boundary or leaving the street view refreshes the full set of props so distant items do not remain on screen.

Packed JavaScript grew by 1,298 bytes gzipped, including the shared module. World data remained at 841,318 bytes gzipped.

Both browsers matched the full 485-entry journal at all 13,330 samples. The average candidate counts were 2.93 on desktop and 2.99 on touch. Neither profile reported an obstructed scene centre. The separate placement audit accepted 1,246 viewpoints per profile, and the offline two-car check passed in both browsers.

## Ground contact, western passages and the Mingdu court

* [湖畔豪庭](hupan-passages.md) has four capped piers beside the garden screens. Both profiles walked 173.47 m through the two openings.
* [祈福名都](mingdu-evidence.md) has a suspended 名杰街 sign and tapered square planters. The English wording and exact position are inferred. A 73.94 m walk and twelve parking departures passed on both profiles.
* [The west park](west-park.md) now uses the existing condenser mesh along two service lanes. Both profiles walked 522.12 m. The close desktop comparison with refreshed shadows cost two extra draws and 4,940 triangles.

The [street scenes](../finds.js) use five contact points each in the [existing tyre pass](../parking-pose.js). At startup this adds 785 sample points to one scan of street geometry. The centre determines height. Pairs 50 cm apart set pitch and roll unless the change reaches 6 cm, so the furniture stays upright beside a kerb. The twin sails fishing set remains on its raised deck.

Before rendering, I compared the 156 ground-level scene centres in each profile with a separate surface query on the same meshes. The counts below use a 6 cm threshold. This checks centre height, not every foot of a chair or edge of a box.

| Profile | Initially high | Initially low | Outside threshold after fit |
| --- | ---: | ---: | ---: |
| Desktop | 24 | 37 | 0 |
| Touch | 23 | 50 | 0 |

[The placement checks](../tests/street-support.test.mjs) cover the shared pass, a kerb, the raised platform and the mahjong tables at 青怡居 and 绿怡十街. Six scenes on each profile moved from paving to nearby garden gaps. The journal identifiers and discovery radii matched the previous build for all 157 scenes. Across both profiles the journal comparison passed 13,330 samples each, and 1,246 viewpoint placements passed per profile. Offline car switching passed on both. Gzipped JavaScript grew by 947 bytes. Gzipped world data stayed at 841,318 bytes.

## Outer traffic approaches and the lake courts

* [Wonderland Gate 3](wonderland-crossing.md) has striped paving, pendant lamps, a ribbed planter and a corrected ramp seam. Both browsers completed the 221.9 m walk. The cut at 02:48 in the film still leaves the interior connection uncertain.
* [Court 681](equ-lake-ends.md#a-second-angle-on-the-681-court) has a new footprint based on historical aerials. The 117 m walk passes the west and south sides of the new building. The test also checks that the building does not cover cars or discoveries.
* [The Yihu garage road](yihu-link.md) has paired speed and direction signs. The 99.15 m return walk passed on both profiles.

In addition to the [parallel departures](#pulling-out-of-parallel-spaces), the [fleet check](../tests/car-bays.cjs) tested door access, pickup, initial clearance and exit for 8,491 ground cars per profile with moving traffic paused. The 63 inaccessible roof vehicles remain scenery. Each browser accepted 1,247 viewpoint placements and passed the offline car switch. Packed JavaScript grew by 1,368 bytes gzipped. Compressed world data stayed at 841,318 bytes.

## Residential follow-up

[倚云居](yiyun-street.md#metalwork-by-booth-129) has raised stone sills where the hillside hid the lower rails. [D区](dqu-evidence.md#thin-railings-on-compact-devices) has lighter compact railings.

## Fifteenth Street and the hillside

* The [blue hatch](cuiyi-fifteen.md#blue-hatch-at-the-east-bend) now has a paved bay at the turn. The approach, hump and westbound departure were checked in both profiles. The next silver car in the source remains unplaced.
* [山泉居](shan-side-gate.md#at-the-booth) gained a daytime attendant and wider repairs around the two covers. The parasol now draws each two-sided panel once.
* The [半山会所 boarding area](club-street.md) has staggered slab joints, planted edging and a bin clear of the new kerb. Both browser profiles completed the walk to the crossing and back.

These changes add 397 gzip bytes to the packed app compared with 1174b71. They reuse existing textures and vehicles.

## Residential streets and garden routes

* [绿怡东路](luyi-east-parking.md#the-three-bays-north-of-fifteenth) now has two southbound cars, a vacant space and two iron covers north of Fifteenth. Both parked cars can be driven out. The western sidewalk links the corner to path 576.
* At [翠湖二十二路](equ-belts.md#approaching-翠湖二十二路-from-either-side) the widened entrance follows the curved edges of the beds. The 65.97 m walkthrough tested both approaches to 福荫路.
* In [康怡雅园](kangyi-villas-evidence.md), the hedges on 222 plots now use 4,440 fewer triangles. The 14-lane walking test covered 3.58 km in each profile.
* Behind [青怡六街2栋](qingyi-garden-bed.md#ironwork-at-六街2栋), the four railing spans retain their diamonds. The simplified uprights reduced the garden view by 998 submitted triangles in compact and 2,998 in full.

The combined app grew by 207 gzip bytes from 1310328. No new models or textures ship with it.

## Garden entrances, roof repairs and window surrounds

* The [walk beside 578](cuiyi-walk.md#continuous-pavement-beside-578) passes the rain canopy and enters the garden. The west pavement alignment now includes the lamp standards and gateposts from Twelfth through Seventeenth.
* [迎风阁](breeze-fence.md#folded-leaves-at-both-garden-openings) uses the supplied grille detail on four folded leaves. Repeating the crest and the rung spacing are estimates.
* [湖景居](hujing-aprons.md#bedroom-window-surrounds) has tiled jambs aligned with the bedroom ledges. The desktop mesh omits 35,136 hidden triangles across 2,928 windows.
* [绿怡花园](garden-seventh-covers.md#pale-roof-above-the-east-end) retains each course on the five repaired roof quarters with 3,477 fewer source triangles on mobile. The three measured WebKit views submitted slightly more triangles overall, with unchanged draw counts.

The packed app grew by 292 gzip bytes from 39235d3. The new details use existing assets.

## Garden visitors and street details

* [千色园](qianse.md#daytime-garden-walks) has daytime walkers on the stone court and alongside the store. On the east side of 绿怡东路 the pavement route now bends around four lamps and two narrow spots. The alignment is estimated from in-game obstructions. [Both pavement sweeps](../tests/luyi-east-people.cjs) sample 45,012 positions per graphics profile over 245 m east and 280 m west. The northern barrier beyond the east sweep still needs review.
* [天湖居](horizon-west.md) has the circular grilles at 3座 and joints on the entrance columns. The revised entrances save 472 triangles.
* [湖畔豪庭](hupan-passages.md) has a fitting on the north pier of 719. The fieldstone generator reuses distances with identical pixel output.
* [倚湖湾](yihu-shops.md) has a second line of gold lettering on the wine shop. The reading is tentative. The new rooftop uprights save 1,076 submitted triangles at the shop view.

The packed app grew by 884 gzip bytes from a749cfe. No new assets are downloaded.

## North gate and garden links

The [east footway](luyi-gate.md#east-pavement-past-the-booth) now continues past the barrier into the north end of 绿怡东路. The 245 m sweep above now extends another 35 m. The west shoulder arm stays down. The photographs date from 2017 and present gate operation is unknown.

At [天湖居 13座](horizon-thirteen.md) the approach has a leaning post and two grates. At [湖畔豪庭](hupan.md) the two slab paths converge inside the garden. The [倚湖湾 16座 garage approach](yihu-link.md) keeps all three arrows on the existing incline. The packed app grew by 570 gzip bytes from 5af4513, reusing existing art.

## Garden pavement and residential gates

* [绿怡东路](luyi-east-parking.md#from-the-cascade-to-the-north-gate-on-foot) has a continuous tested walking line through the shop and plaza approaches, plus new diagonal paint and a cover inside the lattice entrance.
* At [迎风阁](breeze-fence.md) the gold diamond corners meet on both fixed and folded grilles. Sharing the two faces removes 4,464 triangles.
* The two [倚云居](yiyun-street.md#looking-over-the-fire-access-board) fire gate leaves meet across the slope. The striped rail sits in front of the notice.
* [湖景十五街](hujing-fifteen.md) gains a drain beside the tapered bins, saving 26 triangles including the new grate.

The packed app grew by 707 gzip bytes from d04d802. The pedestrian update compares five road vertices directly, avoiding repeated string allocation. The changes reuse existing models and materials.

## Both sides of 绿怡东路

The [pavement walk](../tests/luyi-park-walk.cjs) now runs from station 6 to 681 on road 580, leaving the junctions at each end to the road network. The east route rounds the lamp by the [southern arches](qianse-slide.md#the-steps-from-绿怡东路) and the west route connects the end gardens through the bend opposite the plaza. Offsets are fitted to the existing game kerbs, plants and poles. Chromium and mobile WebKit followed 677.28 m north on the east side and 677.15 m south on the west side. The largest vertical changes were 2.14 cm and 11.05 cm respectively. Each browser also checked 115,692 individual and paired pedestrian positions in both directions with no blocked placements.

[晓峰园](xiaofeng-street.md) gains its entrance tablet, [青怡路](qingyi-entry.md) its booth fittings and [海晴居](haiqing-hall.md) its revised clubhouse windows. The packed app grew by 542 gzip bytes from c20906e. No new external texture downloads are needed.

## The turn from 绿怡东路 to 绿怡南路

The [249 m walk](luyi-shade.md#walking-from-the-mirror-to-the-side-lane) passes eight parked cars. Walkers use the hedge side for clearance, an inferred route where the panorama shows someone passing on the traffic side. The combined sweep found no blocked positions in 137,904 placements per browser across the two roads. Desktop Chromium and compact WebKit also passed the walk and offline car switching.

[月明轩](yue-stop.md) gains the stop’s pavement covers. [青怡七街](qingyi-seven-end.md) gains service court joints and an inferred blind, and [海晴居](haiqing-corner.md) has lighter bin geometry. The packed app grew by 460 gzip bytes from 752eb68. Pedestrians skip six redundant wall probes on fully fitted stretches.

## The western end of 绿怡南路

The [continuous walk](../tests/luyi-south-walk.cjs) now passes [all six shared entrances](luyi-one.md#white-marks-at-the-striped-shelter), clears the junction with 绿怡东路 and the parked row, then returns along the south side. Full Chromium covered 653.07 m and compact WebKit covered 653.02 m. The largest step was 11.95 cm. Both browsers passed 170,904 pedestrian placement checks across the two roads and the offline vehicle switching test.

The [晓峰园 bins and hydrant](xiaofeng-street.md), [康怡雅园 hedge opening](kornville-island.md) and [青怡 play tower](qingyi-play.md) reuse existing materials. The main bundle grew by 96 gzip bytes from c557acf. In the full desktop view facing the striped shelter the renderer reported 1,407 calls, up two, and 4,992,555 triangles, up 592. The compact view used 411 calls and 581,379 triangles. These are single views, not averages for the estate.

## From 绿怡居 through 福荫路 to 福华路

The [continuous route](../tests/luyi-south-walk.cjs) now passes the [shop corner](fuyin-mart.md#the-corner-at-绿怡南路), follows C区 to 福华路 and returns along the south pavement. The player covered 1,390.03 m in Chromium and 1,389.99 m in compact WebKit. The largest step was 11.95 cm. The two-road sweep now checks 234,504 pedestrian positions per browser. Both profiles passed all [38 departures](../tests/cqu-departures.cjs) around the C区 forecourts, plus offline car switching.

The [康怡居 cabinet](kangyi-first.md#cabinet-beside-the-western-post) and [lake bridge booth](lake-garden-entry.md#door-threshold-and-sliding-window) follow adjacent views. The [青怡六街 dividers](qingyi-east.md#divider-geometry) save 1,056 triangles per view at the same draw count. At the shop corner the full view dropped from 2,893,477 to 2,893,330 triangles and gained one draw call. The compact view used 512 calls and 639,943 triangles. The main script grew by 432 gzip bytes from b6eb80a.

The [lighting regression](../tests/street-sky.test.mjs) now locates each surveyed roof by its centre. The compact file has 5,361 base buildings, followed by 49 additional sites. The former fixed indices pointed one roof early. Both lighting resolutions still check every wall corner and compare single and two-stage lighting builds.

## From 福华路 through the palm garden to 福临路

The [return walk](../tests/luyi-south-walk.cjs) reaches the 福临路 crossing and turns into the [palm garden](nineteenth-garden.md#walking-through-the-crescent) on the way back. The same player covered 1,966.67 m in Chromium and 1,966.62 m in mobile WebKit. The maximum step stayed at 11.95 cm. Both profiles checked 277,704 positions on roads 4 and 580 plus the garden circuits, standing pair and offline car switching. Coverage on road 4 ends at station 951. The remaining eastward pavement is untested by this sweep.

[福临十六街](bqu-walk.md) gains hinged lids and [祈福湖](lake-plaza.md) gains the blue course under both wings. The [康怡居 piers](kangyi-streets.md) lose 348 source triangles. The garden view at x733 z83 facing 175° went from 546 calls and 1,879,861 triangles to 548 calls and 1,886,075 triangles including the new daytime visitors. The main script grew by 626 gzip bytes from d2e0011.

## Eastern end of 绿怡南路

Both pavements from 福临路 to the eastern zebra now join the return route through the [福宁路 arcade](funing-mart.md#from-the-arcade-to-the-east-crossing). The player walked 2,891.33 m in desktop Chromium and 2,891.29 m in mobile WebKit with live traffic. The largest step was 11.95 cm. Across roads 4 and 580 the sweep recorded 355,704 positions per browser with no obstructions. Road 4 coverage runs from station 6 to 1,406 of 1,414.48 m. The junction ends beyond those points are outside the sweep. Both builds passed six east parking departures and offline vehicle switching.

The [翠怡 shelter](cuiyi-stop.md) and [twin sails inlet](lake-sail-gate.md) use the existing paving and kerb batches. The [康怡一街 fence](kangyi-southern.md) saves 168 source triangles. The shop view at x1153 z86 used 1,535 calls and 3,448,488 triangles in full Chromium and 597 calls and 915,620 triangles in compact WebKit. The main script grew by 460 gzip bytes from f63e067.

## 祈福天湖路 inner pavement

The [inside walk](tianhu.md#inner-footway-at-福华十八街) connects the roundabout approach past 绿怡南路 and 福华十八街 towards 福宁路. The same player walked 441.91 m in each browser with a maximum step of 12.42 cm. The sweep across roads 4, 580 and 687 checked 394,110 positions per browser including 38,406 on Tianhu. No walkers or conversation pairs hit obstructions. The outer pavement remains unverified where it crosses the mapped estate edge.

At x1363 z33 facing 327°, full Chromium went from 1,558 calls and 2,949,972 triangles to 1,562 and 2,950,020. At 298° in compact WebKit the discs clear the palm. The [湖边 shops](lake-gallery.md), [倚湖湾 booth](yihu-link.md) and [青怡七街 lamps](qingyi-north.md) retained their draw counts in their separate views. The main script grew by 1,165 gzip bytes from d917f72.

## From the roundabout to the 福宁路 playground

The [extended walk](funing-garden.md#day-visitors-and-the-link-from-祈福天湖路) covered 705.28 m in full Chromium and mobile WebKit with the same walker and a largest step of 12.42 cm. The sweep across roads 4, 48, 580 and 687 checked 415,890 pedestrian positions in each browser without an obstruction. Coverage on 48 starts near 十六街. The northern stretch still needs its own sweep.

Six daytime visitors now use the playground and the [环湖南路 forecourt](lake-forecourt.md#daytime-visitors). The [月明轩 shelter](yue-stop.md) saves 150 notice triangles and the [康怡一街 balcony piers](kangyi-infill.md) save 480. The main script grew by 1,014 gzip bytes from a5cc552.

## Northern 福宁路 and the A区 fork

The [north walk](funing-inner.md#from-the-playground-bend-to-the-inner-fork) adds 1,145.18 m from the end of the playground walk, with a 12.80 cm maximum step in Chromium and mobile WebKit. Both sides of 48 between stations 22 and 694 now contribute 115,212 positions per browser to the four-road sweep. The total is 509,322 per browser. The gate approach outside this interval remains unchanged.

At (958, −459) looking towards the parked cars, the measured view retained 426 calls in full and 159 in compact. The change added 250 and 858 triangles respectively before the final bicycle and hedge adjustments. The [海晴六街 stone dishes](haiqing-sixth.md), [青怡六街 gate camera](qingyi-sixth.md) and [倚湖湾幼儿园 play equipment](lakeside-kindergarten.md) have separate measurements. The main script grew by 1,214 gzip bytes from 82080cb.

## 福祥五街 and 六街

The [two circuits](../tests/fuxiang-loop.cjs) run from 福宁路 to 福临路 along Fifth Street and back on Sixth Street, taking opposite sides of both lanes. The same walker covered 1,037.48 m in each browser with a maximum step of 10.46 cm. The route uses the street opening on 福临路. The direct diagonal across the raised corner has a roughly 20 cm drop. The [crowd test](../tests/luyi-east-people.cjs) adds 72,504 positions per browser across the two lanes. The sections within about five metres of the endpoints and random turns are outside this sweep.

At [the hydrant](funing-inner.md#福祥五街-and-福祥六街), the two castings replace one and add two triangles. Draw counts stayed at 966 on desktop and 378 on mobile. The [D区 elevations](dqu-model.md) save 40,184 source triangles. The [山泉居 hose](shan-west.md) and [booth 55 paving](lake-garden-entry.md) use existing materials. The main script grew by 1,397 gzip bytes from 848891f.

## 福临路 between A区 and B区

The [Seventh Street bend, Sixth Street shortcut and old gate](fulin-road.md#seventh-street-bicycle-and-the-gate-walk) connect the earlier circuits. The [crowd sweep](../tests/luyi-east-people.cjs) adds 151,212 positions on both sides of road 698 from station 13 through 895. All 733,038 positions on seven roads cleared in each browser. This covers solo and paired walks in both directions with random turns disabled. The first and last metres and arbitrary crossings still need separate checks.

The [palm garden exit](nineteenth-garden.md), [D区 pots](dqu-funing.md) and [booth 55 bicycle](lake-garden-entry.md) reuse existing materials. The [C区 stair edits](cqu-terraces.md) remove 6,336 hidden triangles. Looking at the Sixth Street corner, the full view added 66 triangles and compact added 72. Draw counts stayed at 582 and 205 respectively. The main bundle grew by 1,024 gzip bytes from b0d8268.

## First through Third and northern 福宁路

The [upper circuit](aqu-evidence.md#third-street-gate-and-upper-walking-circuit) joins the previous 福临路 walk. The [eleven-road crowd test](../tests/luyi-east-people.cjs) adds 164,208 placements per browser on 693 (including the west segment), 672, 692 and 689. All 897,246 placements cleared in both profiles. This test follows each road without randomly turning, stopping about five metres before its ends. The player circuit covers specific turns only. The final fork beyond Third was tested with pedestrian rigs, outside the player circuit.

At (738, −493) facing north, the new gate detail added 82 triangles in full and none in compact. Draw counts held at 708 and 350. See the [湖边 gallery displays](lake-gallery.md), [山泉居 laundry](shan-third.md) and [E区 arches](equ-evidence.md) for separate checks. The combined main bundle grew by 1,189 gzip bytes from 420b2c5.

## C区 north of Seventh Street

The [northern circuit](cqu-links.md#northern-circuit-and-fifth-street-garden) connects four previously tested shortcuts to the two avenues. The [crowd sweep](../tests/luyi-east-people.cjs) adds 182,232 positions across four short streets and the northern stretches of roads 9 and 230. All 1,079,478 positions across 17 roads cleared per browser. The two avenue checks cover stations 768.5 to 947. They leave the longer southern stretches, arbitrary turns and crossings for separate checks.

Other passes cover [the sports hall palms](academy.md#palms-by-the-south-bend), [祈福名都 bank arcade](mingdu-arcade.md) and [lake turf](lake-walk.md). Reusing the shade samples removed 10,556 duplicate vertices during construction. The main script grew by 1,598 gzip bytes from 0cd77b3.

## 福荫路 to 福华路 via 绿怡南路

The [2.64 km walk](fuyin-road.md#terminal-sign-and-the-two-avenues) joins the C区 side streets to both avenues. The [17-road sweep](../tests/luyi-east-people.cjs) now samples both sides of 福荫路 at stations 15.2–949 and 福华路 at 89.4–949. It cleared 1,325,718 positions per browser, including 246,240 more than the northern circuit alone. The estate boundary cuts across the southern end of 福华路. The pedestrian adjustments stop inside that boundary. End approaches outside the sampled ranges and random turns are outside this figure.

Other changes cover [月明轩 boarding](yue-stop.md), the [湖景十二街 verge](lakeview-east.md) and [1,817 arches](bqu-evidence.md#tiled-arch-geometry-in-a区-and-b区). Reusing the crown of each arch in the full model saves 92,667 source vertices and 30,889 triangles. The main script grew by 1,134 gzip bytes from 710e31a.

## Numbered streets through C区, B区 and the eastern courts

[Seventeenth and Eighteenth](cqu-links.md#eighth-street-and-the-cross-estate-walk) join the two avenue walks with the D区 courts. The [pedestrian sweep](../tests/luyi-east-people.cjs) adds 16 streets and 1,491,756 positions to each profile. It covers the shared lanes from Seventh to Eighteenth, then Twentieth to Twenty-third and the inner part of Twenty-fifth. Nineteenth was already covered as 绿怡南路. The test stops at station 144 on Twenty-fifth before the estate boundary and about five metres short of the other street ends.

Before the change the compact test counted 111,360 blocked positions on these additional streets. The combined run cleared all 2,817,474 positions across 33 roads per browser. The sweep advances the walking and conversation rigs along each road in both directions. Random turning and encounters with live traffic are outside the clearance count.

The [倚湖湾 fire passage](lake-ring-bays.md), [dormitory frontage](dorm-walk.md) and [plaza flower sculptures](wonderland-model.md) have separate checks. The main script grew by 2,193 gzip bytes from 668ee49.

## North pool and 十八街

A daytime walker follows the [north pool](lake-fountain.md) paving at a radius of 10.26 m. The person, pace and schedule are inferred. The garden sweep checks both sidesteps and the centre line for a full lap. Other changes cover the [九街 walk](shan-east.md), [school lawn](academy-plaza.md) and [十八街 gate and parking](dqu-courts.md). The compressed main script grew by 727 bytes from befbcce.

The b499034 release added 11 daytime residents across the palm garden, arcade, play area, south forecourt and north pool. The two 千色园 walkers and one shop visitor were already present in ad4d8c4. The next local pass places the first pool encounter near the entrance and adds the small board east of the path. Gate and street crowd filters now compare squared distances, preserving the walking and yielding calculations. Together these changes cost 353 compressed script bytes over b499034.

## Western loop from the south parking rows to the north bend

The [road 20 walking profile](../west-loop-walk.js) follows the mapped bends. Distances increase west from the southern end. It uses the kerbside strip in front of the continuous parking rows, passes behind the [月明轩 shelter](yue-stop.md) and follows both paved walks behind the [迎风阁 bays](breeze-street.md#waiting-under-the-canopy). The eastern walk passes the information case and tree line. Farther north the route narrows at the [hilltop checkpoint](west-checkpoint.md) and passes the [west yard](west-yard-drive.md). Exact walking lines are estimates. Where bays occupy the full footway, pedestrians share the edge of the road.

Before this change the mobile sweep recorded 7,616 obstructed positions out of 21,612 over the 126 m frontage at 迎风阁. The [extended check](../tests/luyi-east-people.cjs) now samples from 5.4 to 1,957 m on road 20 at 7 cm intervals. It checks both directions and both sides with individual walkers and pairs. The clearance count excludes turns, interactions with moving vehicles and the last few metres at the junctions. A [second test](../tests/west-loop-walk.test.mjs) checks both walks against the estate outline and verifies the visitor's foot height around the tree.

The [倚湖湾 path behind 16座](yihu-link.md), [康怡居 pool furniture](kangyi-pool.md) and [south landing paving](lake-plaza.md) have separate checks. The combined packed script grew by 1,214 gzip bytes from 43f3f4f.

The combined run cleared all 3,152,046 samples per profile across 34 roads. On road 20 the 288.38 m player walk and all three photo-row departures also passed.

### Six-road pedestrian baseline

A separate compact diagnostic advanced the same walker and conversation pair every 10 cm, stopping five metres short of each end. It counted positions that failed either the blocked check or the 32 cm clearance check. These are samples of simulated routes. They do not measure pedestrian numbers or determine where the real pavement is.

| Road | Blocked samples | Total samples |
| --- | ---: | ---: |
| 祈福大道 18 | 37,308 | 84,756 |
| 学院路 192 | 35,574 | 114,036 |
| 祈福大道 8 | 21,176 | 73,188 |
| 7 | 19,643 | 73,128 |
| 祈福大道 17 | 8,535 | 84,852 |
| 鸿福路 568 | 7,944 | 73,572 |

### Divided avenues and 学院路

After the changes the [integrated sweep](../tests/luyi-east-people.cjs) passed 3,655,578 positions on 40 roads per browser. The six additions account for 503,532 positions. On [学院路](xueyuan-road.md) the two sides follow different paths. On the four [north](avenue-eight.md) and [south](south-avenue.md) carriageways of 祈福大道 and on [westbound 鸿福路](wonderland-food.md), both incoming sides join the same outer walk. The test checks both arrivals. It keeps the rider across the road from the actual walk. The counts include repeated positions and exclude movement through junctions and interactions with passing traffic.

[Crossing checks](../tests/avenue-crossings.cjs) cover travel in both directions between 7 and 8, 17 and 18, and 11 and 568. A vehicle on the far carriageway holds the walker at the near kerb. When it leaves, the walker crosses both sets of stripes and continues on the opposite survey line. A stripe without a confirmed partner at these divided crossings remains visible but does not start an automated crossing. Only the three paired crossings have been tested here. The path between stripes and pedestrian behaviour are estimates.

The combined script grew by 1,252 bytes gzipped from d34901f. The road profiles share interpolation code and reuse constant offsets. The two silver covers reuse the existing parked vehicle meshes. No additional image or model downloads are needed.

## Pedestrians around the hotel, 绿怡南路 and 海晴居

* [Convention frontage](office-bank.md#people-on-the-convention-frontage) adds a daytime visitor using the shared walking rig. Through routes on 332, 333, 437, 439, 722, 723 and 724 follow the gaps between walls, lamps and parked cars. The hotel has a narrow shared road edge.
* [绿怡南路](luyi-west-walk.md) and [海晴居](haiqing-west.md#walking-past-the-bays) add three more roads to the clearance sweep. The 2017 panoramas show the parking arrangement. Present occupancy and walking lines are estimates.
* [环湖西路](lake-recreation.md) adds two covers and a drain on the parking approach. The revised rear path saves four submitted triangles at the audited view with one extra draw call.
* Follow up on 243 by the west wall, the widened signal approach on 245 and the full-detail obstructions on 1049. The static checks exclude spontaneous turns, moving traffic and reactions to an approaching player.

The [walking check](../tests/luyi-east-people.cjs) passed 4,016,322 positions on 50 roads per browser in desktop Chromium and mobile WebKit. The convention visitor also cleared a full circuit with both lateral offsets. The packed app script increased by 887 bytes gzipped from 5af3867. Both offline builds ran the two-car switch and return check.

## West approaches and 福华路

* [The west drive to 绿怡南路](west-wall-walk.md) on 243 and [the north side of 毓正小学](edge-walk.md) on 1049 now clear the wall and poles in both profiles. The 2019 camera offset on 243 leaves the booth position uncertain.
* [福华路 under the bridge](fuhua-junction.md#walking-beneath-the-bridge) on 245 now fits a footway beside both palm rows. The route ends before the eastern signal refuge. The [convention canopy](office-canopy.md) has two downlights fitted to the 2021 views and saves 64 desktop and 96 mobile triangles in its entrance view.
* [The pedestrian sweep](../tests/luyi-east-people.cjs) passed 4,131,282 static positions on 53 roads per browser. The packed script grew 291 bytes gzipped from 4024a24. Remaining leads include 67, 268, 282, 459 and 705. Recheck roads that redirect walkers separately, since redirected stations do not establish a collision.

The [Wonder Park route](../tests/estate-park.cjs) completed 851 m on foot and 51.8 m by car on 福华路 on desktop and mobile. For the next pass, check road 282 against the parallel part of 332. Their centrelines are about 10 m apart from the 鸿福路 bend to the north junction. Clearance on 332 alone does not establish a walkable median.

## 学院路, 鸿福路 and the food street

* The [paired frontage](huoli-layout.md#the-two-names-on-the-green-fascia) on 282 and 332 now keeps through walkers away from the median. The west post office and bank share one texture with separate bilingual labels. Along the [south side of Wonderland](wonderland-lifestyle.md) the red 生活坊 arch replaces generic fins. The arch view saved 32 triangles at a cost of one extra draw call in each profile.
* Eastbound road 11 and the approach on 569 join the existing westbound route on 568. Compare the [2023 bus views](road-backgrounds.md) and the [kiosk and speed sign](xueyuan-road.md). Outside the booth and stool the walk briefly follows the road edge, 3.85 m from the centre. The walking offsets are estimates fitted to the model. The split crossing by the booth is distinct from the paired zebra farther east.
* [青怡居 and 海晴居](west-approach-walk.md) on 67 and 459 and [耀福街 and 福宁路](east-approach-walk.md) on 268 and 705 now follow the sheltered and parked edges.
* Desktop Chromium and mobile WebKit each checked 4,359,198 positions on 60 roads. The offline app script grew 1,241 bytes gzipped from ef9254c. Road 461, the lake loop and 湖景一街 still need clearance work. The route audit excludes surrounding non-estate streets.

The [moving pedestrian test](../tests/hongfu-walk.cjs) passed seven trips per browser, covering both directions past the kiosk, the two outer walks and the turn back before the median. The follower can choose a side road. In that case the test checks the first step onto the branch and retries the through route. It does not validate the entire branch.

## Lake circuit and 海晴居 exit

* Roads 5, 620 and 621 now carry through walkers around the three sides of the lake. The [southern threshold](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021557192029B&from=PC) shows the bollards and triangles. The [north entrance](lake-north.md#mirror-and-direction-board-at-the-north-entrance) adds a convex mirror and direction board. The [parking walk](lake-recreation.md) behind the west bays keeps its existing ramps. The [landing banner and badge](lake-gallery-signs.md) reuse the existing signs.
* Compare the [3 May 2017 booth and outbound arrow](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705031014437639B&from=PC) with the [海晴居 exit](fuyi-span.md) on road 461. The west verge narrows to the shared concrete edge through the parking rows. The walking offsets are inferred from the mapped drive, parked cars and clearance around the turn. [湖景一街](hujing-walk.md) and the [west approach](lake-west-approach.md) cover 647 and 622.
* The [static sweep](../tests/luyi-east-people.cjs) checked 4,866,090 positions across 66 roads per browser. A 10 cm station step at 50 ms advances the centreline at the 2 m/s smoothing limit. On the outside of bends this outruns the model. Roads 5, 620, 621 and 461 therefore use the existing 7 cm spacing. [Moving checks](../tests/lake-footways.cjs) covered both directions and both sides of six sections at 0.96 and 1.45 m/s, 48 runs and 80,636 updates per browser. Random turns trigger a fresh attempt after checking the first step onto the branch.
* Desktop Chromium and compact WebKit each drove out of four west bays, completed a 685.79 m walk to the north shore and crossed the ring ramp on a separate 90.43 m return trip. The packed script grew by 1,175 bytes gzipped from a0524c7.

### Performance follow-up

At [the gallery looking across the water](../index.html#survey/551/854/336/5/71/1.8) the full scene submitted about 8.3 million triangles on desktop and 1.95 million on mobile. The plain material accounted for about 2.08 million and 480,000 respectively. Check visibility ranges on the large opaque batches and compare matching street screenshots before reducing any ranges. Several material names share a single material object, so a material count alone cannot isolate individual objects.

## Daytime play, waterfront and street details

* [青怡居](qingyi-play.md#daytime-play) has two daytime visitors beside the play tower. The garden walk covered 75.72 m around the equipment and back in each profile.
* The [祈福迎风中街 sign](breeze-plate.md) follows the spacing in the supplied photo. The 288 m route and three vehicle departures passed in both profiles. The compact tower façades behind the sign still lack some of the photographed detail.
* The [Wonderland lookout](club-canal-lights.md#the-silver-lookout) uses fanned wires under its curved rail. The 142.25 m return walk reached road 437. At the [school dorms](dorm-walk.md) six narrow intake panels now use the shared grille texture. The 216.94 m walk to the kindergarten passed on both profiles.
* The combined packed app script grew 314 bytes gzipped from ceebbbc. Both offline profiles changed cars and returned to the original vehicle.

## Residential façades and school bus approach

* The [compact 迎风阁 geometry](breeze-photo.md#compact-towers-behind-the-street-plate) now wraps 16 ends of eight verified towers behind the street sign. Balcony depth and window spacing remain estimates.
* At [福怡路](fuyi-school.md#queue-feet-and-hanging-flags), six floating pads now follow the pavement and the queue panels meet both rails. The [福宁路 sale board](funing-mart.md#the-entrance-sale-board) has two feet, a raised header and flat rows of printed offers. The print is schematic.
* [Directional wall selection](compact-sightlines.md#directional-wall-selection-on-residential-streets) reduced rendering work most at the night mall entrance. The combined app script grew 1,424 bytes gzipped from b9078ed. Both offline browsers changed cars and returned to the original one.

## 祈福大道 and western gardens

* [Six pavement connections](bend-walk.md) link the two traffic islands to the divided avenue. Both profiles passed 52 pedestrian trips, a driving lap and five departures. The pedestrian clearance sweep now covers 69 roads.
* The [康怡居 pool shelter](kangyi-pool.md#north-fence-shelter) has a tiled roof and a high plaque. The [康怡雅园 cabin](kornville-island.md#cabin-beside-path-475) has paired panes and clipped panels. The widths and unreadable plaque markings are approximate.
* Along [海晴居 drive 457](haiqing-end-gardens.md#separated-pier-caps-and-drain-slots), separated pier bands and fitted drain slots keep the garden details visible. Both profiles tested twelve departures on 457. The packed app script grew 746 bytes gzipped from 24f5910, with no new texture downloads.

## 绿怡南路 and 鸿福路

* Eight more [pedestrian turns](bend-walk.md) connect the north and south pavements on both sides of each ring. Desktop Chromium and mobile WebKit each passed 68 crowd trips and 653.21 m of player walking. The paths are fitted to the existing road model.
* The [palm island](avenue-circle.md) has open chevrons on grounded poles. The [福怡路 corner](fuyi-turn.md) has three revised striped bollards. The [绿怡一街 shelter](luyi-first-stop.md) has posts that meet the roof and five flat notices. The packed app script grew 348 bytes gzipped from 309c19e without adding texture downloads.

## Residential lanes at the palm roundabout

* Both edges of 蝶舞十街, 湖景二十五街, 湖景二十六街 and 绿怡一街 now have [pedestrian turns](bend-walk.md#residential-streets-on-the-palm-ring) at the palm ring. A continuous 1,471.46 m player walk visits all four. The off-road planting and parking constrain the usable width. Street-edge routes and turning rates are estimates.
* The [canopy by the hydrant](diewu-ten.md), [woven screen at house 496](luyi-first-east.md) and [shop terminal](hujing-shop.md) reuse existing materials. Together the models add 54 triangles. The shop view adds two compact draw calls. The packed app grew 788 bytes under gzip level 9 from a348ef3.
* The [eight outer corners](bend-walk.md#opposite-ends-of-the-four-residential-lanes) now connect both sides to 绿怡东路, 湖景路 and [lane 498](lane498-walk.md). Both profiles completed the 2,240.79 m return walk and a separate 1,505.41 m check of the two edges of 498.
* The [four iron covers](luyi-first-east.md#four-covers-at-the-hydrant) and [entrance handrails](lakeview-east.md) together save 220 triangles across the models. Neither reference view added draw calls. The packed app script grew 559 bytes under gzip level 9 from 9364a82.

## 蝶舞轩 and 康怡居 residential turns

* The western survey followed 498 south to sixteen more side streets. Junctions 489, 490, 492 and 493 required a positional tolerance. Their western endpoints differ from the regraded lane vertices by less than 5 cm. Several internal lanes have no name in the survey.
* First desktop clearance sweep of roads 482–497 sampled each 10 cm, with a 39 cm radius at the station and 45 cm ahead and behind. At 15 cm inside the road edge, 29 of 32 sides were clear. The north sides of 486 and 493 and the south side of 495 still hit obstacles even at a 1.55 m offset from centre. The separate moving checks below use the open edges.
* [Twenty-nine western and six avenue turns](lane498-walk.md#sixteen-streets-south-of-蝶舞十街) now work in both directions. Each browser completed the continuous 8,408.88 m walk and the 317.88 m driving loop through nine checkpoints. On 486, 493 and 495 walkers share one edge. The simulation retains existing parked cars.
* Compare the [butterfly basins](diewu-butterflies.md#bowl-lip-and-stepped-pedestals), [康怡六街 tile courses](kangyi-oval-walk.md) and [paired entrance lights](kangyi-rows.md). At the basin viewpoint the desktop renderer submitted 9,284 fewer triangles and compact submitted 1,088 fewer. Draw calls stayed level at the three comparison views. The packed app script grew 650 bytes under gzip level 9 from 17994df.
* The next five junctions to inspect lie along 232 m of 康怡径 (253). It meets lanes 497, 496 and 495 at stations 72.00, 118.75 and 160.85 and 青怡路 (85) at both ends. The first desktop clearance sweep passed both sides of 253 at 2.60 m from centre. On 85 the positive side passed, but the negative side hit obstacles between stations 13.1 and 234.5. These probes have yet to be verified by moving turns.

## 康怡径 and 青怡路

* All five junctions of the garden curve now have [walking turns](bend-walk.md#康怡径-and-青怡路). Another three turns connect 青怡路 to 绿怡南路 and 康怡一街. The 2,191.49 m route passed on desktop Chromium and compact WebKit. The west edge south of the garden remains obstructed. People approaching the parking row turn back there.
* Compare the [yellow box at the gate](qingyi-junction.md), [paired window stacks](kangyi-oval-walk.md#paired-service-bays) and [shared entrance sign](kangyi-island.md). The paired bays now share the casing and plinth surfaces to stay within the existing geometry budget. The three comparison views kept their draw counts. The packed app script grew 638 bytes under gzip level 9 from 8604925.

## The two small residential roundabouts

* [Sixteen walking links](bend-walk.md#青怡居-and-康怡居-roundabouts) connect the 574 and 447 loops to their streets. Each browser walked 2,097.47 m from 青怡路 to the 康怡居 fountain and back. The existing nine-checkpoint driving loop passed at 317.88 m. The 100-road clearance sweep checked 6,210,126 positions per browser.
* Compare the [paved fountain apron](kangyi-arc.md), [barrier cabinets](kangyi-island.md) and [graded booth curb](qingyi-entry.md). The apron reused the triangle budget of the parking markings. The two booth changes together saved 92 triangles. Draw calls stayed level at each comparison view. The packed app grew 712 bytes under gzip level 9 from 67260a4.

## 青怡路 north and 绿怡十一街

* [Sixteen new turns](bend-walk.md#青怡路-to-鸿福路-and-绿怡东路) connect the kettle circle, north circle and approaches. The 2,195.85 m player route uses the documented crossing north of 六街 and visits the other side of 祈福大道 without reloading the world. The 106-road sweep checked 6,365,610 positions per browser.
* Compare the [kettle foot](qingyi-circle.md#the-kettle-foot), [slatted bench](qingyi-north-gate.md#shelter-bench) and [gate opening](qingyi-sixth.md#booth-facing-祈福大道). The respective views changed by +60, −32 and −24 triangles. Draw calls stayed level in each. The packed app gained 459 bytes under gzip level 9 from e3119ab.
* The three junctions on road 68 use the following ring and arm stations in model metres. The curved line around the booth on 78 avoids the obstructions at 113.4–115.5 m on a straight offset.

| Road | Negative edge | Positive edge |
| --- | --- | --- |
| 573 | 216.683 / 211.307 | 2.410 / 211.287 |
| 77 | 111.982 / 1.910 | 107.152 / 1.935 |
| 78 | 57.672 / 1.905 | 53.627 / 2.070 |

At 湖景十三街 (668), the north edge passed a 2.6 m offset check. Twelve obstacle intervals remain on the south side. Proximity to the ends of 21 and 619 does not demonstrate a pedestrian crossing of 祈福大道.

## Side streets between 祈福大道 and 绿怡东路

* [All fourteen residential streets](bend-walk.md#绿怡东路-and-the-fourteen-side-streets) now share walking turns with 绿怡东路. Thirteen reach the avenue. The 25 new turns and two existing turns passed in both directions. The continuous 3,817.28 m walk uncovered two [pavement gaps](luyi-stops.md#footways-behind-the-benches), now repaired. Desktop Chromium and compact WebKit each checked 6,849,726 walker positions across 119 roads. The 七街 and 十五街 driving checks passed in both profiles.
* Compare the [clothesline on 六街](luyi-six.md#the-low-clothesline-on-sixth), [corner glazing on 九街](luyi-nine.md#ninth-street-corner-glazing) and [lanterns on 十街](luyi-ten-east.md). The three reference views saved 72, 78 and 60 triangles respectively at unchanged draw counts. The packed app grew 1,311 bytes under gzip level 9 from 5394e7a.

## 湖景居 streets and courts

* [Forty-two walking turns](bend-walk.md#湖景居-from-一街-to-二十三街) connect twenty terrace streets and the two southern corners of 一街. The player covered 5,510.30 m in one continuous walk per browser. The [five groves and two courts](hujing-openings.md#the-two-pale-rims) also passed the 3,917.18 m round trip. The seven [parking departures](../tests/avenue-aisle-drive.cjs) along the avenue and at the fountain passed in both profiles.
* The court surfaces saved 744 triangles in the full view and 48 in compact. The [十五街 hedge and awning](hujing-fifteen.md#hedge-at-the-return) and [二十六街 shelter](hujing-shop.md#shelter-end-frame-and-central-notice) each saved 16 triangles of geometry. The packed app grew by 1,063 bytes under gzip level 9 from 9716050. The 139-road sweep checked 7,636,350 positions per browser.

## 湖景径 and 翠湖居

* [Forty-two turns](bend-walk.md#e区-and-翠湖居) now join the footways of 学院路, both terrace ends and the lanes by the roundel. The 3,179.80 m player test uses existing zebras across 学院路 and 福荫路. The moving check covers all 42 turns in both directions. The 150-road sweep checked 7,961,706 positions per browser.
* Compare the [portable posts at 21–23](cuihu-gates.md#portable-posts-at-the-east-gates), [rising gate leaves on 22](equ-belts.md#the-rising-leaves-at-翠湖二十二路) and [opening windows above the W4 stair](equ-evidence.md#opening-lights-on-the-w4-stair). The post view saved 148 triangles on desktop and 124 on compact. The gate leaves saved 12 and each stair saved 10. The packed app grew 1,214 bytes under gzip level 9 from d8494ac.

## 福荫路 and 福华路

* The [112 walking turns](bend-walk.md#福荫路-and-福华路) cover 48 approaches on 9 and 64 on 230. A continuous 4,541.46 m player walk and 38 northern parking departures passed in each browser. Pedestrians stay on the east arm at 福华三街 and turn back before the boundary at 福华二十五街.
* The [你我他 entrance](fuyin-mart.md#the-lettering-above-the-red-mat) now has the photographed ribbon and a graded apron. The largest step on the mat walk fell from 17.2 to 9.65 cm. The view saved 42 triangles and one draw call. The [C区 bins](cqu-canopy.md#the-two-bins-at-福华路) saved 40 triangles. The [booth](estate-northeast.md#booth-facing-福华七街) saved 72 triangles in the desktop view and added four on compact, with level draw counts. The packed app grew by 2,329 bytes under gzip level 9 from fc19f3f.

## 福临路 and 福宁路

* The [86 additional turns](bend-walk.md#福临路-and-福宁路) close the gap at 七街 and keep each end of a split street on its own side of the avenue. Desktop Chromium and mobile WebKit each passed a continuous 4,396.23 m walk and 100 [D区 parking departures](../tests/dqu-departures.cjs). Eight departures needed a preliminary manoeuvre in each browser.
* Compare the [arched gate](fulin-road.md#the-carriage-gate-at-seventh-street), [spiral slide](funing-garden.md#the-spiral-from-十七街) and [paired drain](funing-road.md#drain-and-speed-strip-at-the-parking-lane) with their May 2017 views. Draw calls held steady at all three viewpoints. The packed app grew 2,115 bytes under default gzip compression from e607363.

## D区 parking rows and 湖畔豪庭

* The [southern curve and parking rows](bend-walk.md#southern-curve-and-parking-rows) gained 14 side street turns and a continuous inside pavement. The outside path turns back on both sides of the estate boundary. Each browser passed 1,876 moving pedestrian trips and 100 D区 parking departures. The player can re-park a car on 二十街 and walkers move around it.
* The May 2017 details include [十八街 water fittings](dqu-courts.md#water-fittings-west-of-the-gate), [a drying shelter and towels](dqu-nursery.md#drying-shelter-on-twentieth-street) and [globe lamp frames](hupan.md#globe-lamps-at-the-south-fork). The packed application grew by 2,156 bytes with default gzip compression from 08d78ed.

## 福怡路

* The [two outer pavements](estate-pavements.md#qifu-112-follow-up-on-福怡路) had no obstruction or boundary flags in 12,972 placements per browser. Walkers cross both carriageways at four paired zebras and wait for the far lane. A continuous player walk covered 3.89 km. The southernmost median still has a planting too close to the direct walking line.
* Compare [自然之花](fuyi.md#red-trays-beside-自然之花), [the hospital directory](fuyi-median.md) and [the tree beds](fuyi-verge.md). Draw calls held steady at the three measured views. The default gzip size of the packed app grew by 1,287 bytes from 6345918.

## 耀福街 and the western exit

* The 26 January 2021 [洗车 sign](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800122101261351045435A&from=PC) on the southwest portal approach has a yellow left arrow and 向前80米. The [next tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800122101261351045435A&from=PC) shows a round cover and the mesh fence. A [red hydrant](https://mapsv0.bdimg.com/?qt=pdata&pos=4_10&z=5&sid=09004800122101261351045435A&from=PC) stands between the fence and the pier. The [portal walk](../tests/yaofu-portal-walk.cjs) passes all three details.

* The [exit booth](kornville-lane.md) and [海晴居 balcony](haiqing-east-entries.md) use May 2017 views. Both [outer walks](estate-pavements.md#qifu-113-at-the-tunnel-and-the-western-exit) passed on desktop and mobile, along with 1,908 pedestrian trips and 344 vehicle departures per browser.
* Three people wait by the [south terminal rail](transport-roof.md#waiting-beside-the-south-rail) and three visit the [lake pavilion and sand](lake-access.md#visitors-under-the-long-roof). These daytime groups use the existing characters. Distance comparisons for visibility and detail now use squared distances. The packed app grew by 1,076 bytes gzip from a368b23.

## Next checks

* The remaining 270 obstruction flags include 118 on loop 455. Check that loop, Wonderland frontage 191 and hospital road 320 against the estate polygon. There are 86 exterior placements across 14 roads. Check the [ten candidate side-street turns](estate-pavements.md#side-streets-to-verify) independently of the through walks.

## 海晴居 fountain and boundary walks

* The [three fitted roads](estate-pavements.md#qifu-114-at-the-fountain-and-entry-roads) passed 1,932 moving trips across the suite per browser. The packed app gained 255 gzip bytes, with no new meshes or textures.
* Next inspect 12 and 13 west of 迎风阁, then 726 along x = 236 m. These three account for 68 of 148 remaining obstruction flags. Check the 46 exterior placements separately, including the ends of paths 242 and 286.

## 山泉居, 迎风阁 and the estate boundary

* The [山泉居 loop](shan-loop.md) links the gate approach to both ends of the hill road. The [迎风阁 covers](breeze-fire.md#covers-before-the-yellow-box) add one draw call in each profile. The garden paths use 112 fewer triangles. The packed app grew by 817 gzip bytes from 875c68a.
* The [boundary pass](estate-pavements.md#qifu-115-at-the-perimeter-and-山泉居) reduced exterior placements from 46 to zero in the ordinary pedestrian screen. Each browser passed 2,060 moving trips. Check the remaining 78 obstruction flags starting at road 22, 倚湖街 and the four lanes near the fountain and western exit.

## 海晴居 turns, western drives and paired visitors

* Three [new turns](haiqing-checkpoint.md#walking-between-the-gate-the-ring-and-绿怡路) connect both outer walking lines to the fountain and the east one to 绿怡路. The checkpoint camera stayed at 509 calls and 1,923,503 triangles on desktop and 267 calls and 528,701 triangles on mobile. The packed app grew by 1,101 gzip bytes from 7596f67.
* The [clearance checks](estate-pavements.md#qifu-116-across-the-remaining-approaches) report zero flags for ordinary and paired placements in both browsers. Each browser also ran 2,126 moving trips, the [western and hospital walks](../tests/west-lanes-walk.cjs), the [lake and plaza walks](../tests/lake-lanes-walk.cjs) and 32 海晴居 parking departures.
* Next revisit the [ten potential 福怡路 turns](estate-pavements.md#side-streets-to-verify). Verify the median and crossing approach for each side before letting pedestrians use them. Check the side junctions at 449 and 725 for vertical steps.

## 福怡路 corners and two entrances

* [Twelve pavement turns](estate-pavements.md#qifu-117-on-福怡路) connect the avenue to four side roads, including both ends of 461. The continuous walk, 22 crossing trips, courtyard drive and offline car swap passed on desktop and compact mobile.
* The [5号站 bin](fuyi-board.md#west-pavement-at-5号站) now stands above the paving. Simpler markers elsewhere on the avenue saved enough geometry to cut 160 triangles in each stop view, at 645 desktop and 337 mobile draw calls. The [entry paving](estate-edges.md) on 449 and 725 uses existing materials. The packed app grew by 327 bytes gzipped from e481bc7.
* Next check both outer walking lines at the [fire station island](fuyi-island.md). Trace the turn toward 湖景一街 separately from the planted centre and verify how much room remains by the signs and covers.

## Fire station and 湖景一街

* The [four corners](fuyi-island.md#walking-to-湖景一街) now lead to the outer pavements. The placement screens checked 298,778 ordinary and 16,132 paired candidates with zero flags in Chromium and compact WebKit. Road 648 no longer supplies spawn positions.
* The [grass shoulder](fuyi-island.md#inside-kerb-and-grass-shoulder), [court supports](fire-station.md#the-court-facing-湖景一街) and sloped station return reuse existing materials. The packed app grew by 1,758 gzip bytes from 05edde5.
* Next check oncoming traffic beside the three parked cars westbound on 湖景一街 and the grade of the north pavement across 498. The latest island drive passed with moving vehicles disabled.

## 湖景一街 from the fire station to the east end of the parking row

* Both browsers passed the [moving encounters and 25 westbound starts](station-return.md#driving-east-past-the-hall), both island drives and 500.21 m of walking around the four corners. The newly graded walk past 498 peaked at a 3.91 cm step.
* Three Baidu camera positions support the [four-storey hall](service-hall.md). The earlier two-storey estimate and the generic phone block have been replaced. At the street camera the full view changed from 168 to 166 calls and 281,842 to 280,514 triangles. Compact changed from 80 to 86 calls and 121,948 to 134,456 triangles. These are whole views. The fitted building and forecourt contribute 2,846 source triangles. The app and shared chunk grew by 433 gzip bytes together versus f58ac69.
* Next inspect the end of the parking row at x −139.9, the junctions at −150.5 and −121.6 and the connection to the [south parking courts](lakeview-south.md). Check both turning movements and pavement access through the gaps before extending the straight-through traffic checks.

## Qifu 122 · 祈福名家幼儿园 to 鸿福路

* [The west landing and two grass shoulders](mingjia-evidence.md#from-the-landing-to-耀福街) join the footways on 268 and 567. The moving test now covers 2,164 trips including the new turns. Both browsers cleared 298,684 ordinary and 16,120 paired placements.
* [Five parking spaces](east-approach-walk.md#freeing-the-northbound-lane-by-祈福名家幼儿园) leave the northbound lane open. The [oncoming test](../tests/mingjia-traffic.cjs) met a car and a coach in both directions with a minimum 3.43 m between vehicle centres during overlap. The [two drives](../tests/mingjia-arcade-drive.cjs) reached the street for the [遇见湘 display](estate-north-gaps.md#遇见湘-on-the-west-return) in 572.56 m, then returned on the eastbound carriageway in 554.96 m. Those drives kept parked cars and disabled moving traffic. The packed app grew by 1,880 gzip bytes from 02da80c.
* The new [opposing lane screen](../tools/estate-oncoming.cjs) samples the straight-through traffic targets every metre inside the estate, at least 10 m from the ends of two-way spawn roads. In both profiles 2,517 of 16,526 stations on 13 of 32 roads had overlapping nominal widths for a pair of cars or a car and coach after parking avoidance. These are screening flags. The tool omits turn choices, approach speed, body rotation and waiting. Run `node tools/estate-oncoming.cjs /tmp/lanes.json` and repeat with `WEBKIT=1` against a local source server.
* Check 祈福天湖路 687 at station 240 near (1367.3, −45.2) next, then the west loop 20 at 1280 and 湖景路 622 at 527. Their worst cases involve two cars as well as coaches. Also review 48, 1049, 14, 698, 437, 723, 67, 245, 243 and 458. Keep the inner walks and crossing reservations intact.

## Qifu 123 · Passing parked cars inside Clifford

* The [opposing traffic screen](../tools/estate-oncoming.cjs) flagged 2,517 of 16,526 metre samples on 13 of 32 roads in Q122. After fitting the [lanes](../parking-lanes.js) it flagged zero in desktop Chromium and compact WebKit. This checks car pairs and car versus coach on the centreline schedule. The offsets are gameplay estimates. Projecting a nose-in car onto the road normal also avoids swerving when the parked body already clears the lane.
* [湖景路](lakeview-east.md#passing-at-eighteenth-street) keeps its painted spaces with 36 fewer occupied bays. [祈福天湖路](tianhu.md) keeps all 13 displaced vehicles on 绿怡南路. The [western bends](western-lane-bays.md) and [迎风阁](breeze-bays.md) retain their cars. On the [海晴居 fountain approach](haiqing-circle.md) two nose-in cars sit 69 cm farther back and three parallel cars fit between the crossing and the turn. A [鸿福路 car](../tests/hongfu-spur.cjs) moved from the sharp bend to the same kerb at station 127. The precise bay positions and occupancy are inferred.
* The [driving replay](../tests/estate-oncoming.cjs) tested all four combinations of sedan and coach at 23 stations per profile. The closest moving bodies cleared by 3.48 cm on 1049 at 177 m. The closest parked clearance was 3.02 cm at 16 m on 458. These scripted 6 m/s through runs exclude random turning choices. Revisit both at varying speeds, the entry to ring 455 and the pedestrian crossing where 687 meets 绿怡南路. Static footway clearance does not predict when a driver will yield.
* Both profiles passed 298,684 ordinary and 16,120 paired pedestrian placement checks. At the linked 湖景路 view compact rendering saved 14,984 triangles and two draws. Compared with Q122 the packed app and shared module grew by 1,013 bytes combined with gzip. The self-contained HTML grew by 15,935 bytes.

## Qifu 124 · 海晴居, 第十九街 and the west gates

* The [western parasol, table and red chair](haiqing-checkpoint.md), [booth beside the tennis fence](breeze-evidence.md#the-booth-beside-the-tennis-fence) and [第十九街 sign, hedge, hydrant and drain](east-tables.md#the-sign-and-hydrant-at-第十九街) follow adjacent May 2017 views. Sizes and exact positions are estimated. The gate furniture is a historical detail. Check newer views for changes in use.
* [The fountain traffic replay](../tests/haiqing-turn-traffic.cjs) covered 14 routes per profile. A coach approaching from 458 used to overlap a radial bay by 2.33 m. The [continuous entry](haiqing-checkpoint.md#driving-beside-the-fountain) clears the ring and the opposing exit. [Oncoming replays](../tests/estate-oncoming.cjs) now exercise 276 cases per profile across three speed combinations. The [covered saloon](haiqing-lane.md#turning-past-the-covered-saloon) and [毓秀小学 exit](western-lane-bays.md#keeping-the-school-exit-clear) remain accessible. The [district drive suite](../tests/district-drives.cjs) passed 345 distinct departures per browser including all twelve on the school hill.
* At the sampled views the parasol group adds 236 triangles without new draws. The booth saves 72 source triangles. The crossing adds 828 triangles and one draw in desktop Chromium, 508 triangles and three draws in compact WebKit. The packed app grew by 1,388 gzip bytes over Q123, with the same shared module.
* The closest sampled passing gap remains under 3 cm on 1049. Examine the bays and parking angles beside its 177 m station and test departures at the near end. Audit other circular roads for turns adjacent to the survey seam. The fountain treatment is local to 455.
* A first graph check at motor-road ends inside the estate using follower choice 0.91 found two more sharp entries within 18 m of a loop reset. Check 福怡路 649 into 648 at (−490.9, 839.7) and 1109 into 1108 at (−971.4, 674.7). Their remaining arcs are 11.6 m and 15.3 m respectively. These are candidates for a driving replay, not confirmed collisions.

## Qifu 125 · 福怡路, 月明轩 and the western school bend

* A pair of May 2017 views supports the [no-entry disc and clipped bed](fuyi-nose.md) on 福怡路. The [月明轩 entrance](yue-stop.md) now has a continuous curved hedge, a stone rim and a round cover. Dimensions and offsets are estimated. Both profiles passed the island walks and the shelter approach. The 福怡路 sign uses existing batches. The full 月明轩 view saved 128 triangles at a cost of one draw. The packed application grew by 653 gzip bytes over Q124.
* Both [roundabout replays](../tests/fuyi-yue-traffic.cjs) crossed the survey reset with clearance to the modelled island. The southern return on 646 needed a single continuous turn. The [player drive](../tests/fire-island-drive.cjs) covered all three routes per profile and the coach cleared all six parked cars. At [毓正小学](edge-walk.md#coaches-passing-the-last-bays) the smallest opposing gap at station 177 increased from 2.84 to 16.83 cm. The 21 departures passed on both profiles.
* The [internal bend screen](../tools/estate-bends.cjs) checked 32 paths around ten vertices with a heading change of at least 35 degrees. Both profiles went from one predicted parked-car contact to zero after the [海晴居 adjustment](haiqing-west.md#passing-六街-and-the-southern-turn). The 457 → 459 → 458 drive also passed with live steering. The screen uses planar rectangles, through choices and nominal speeds. It excludes junction choices, moving obstacles and height differences.
* Investigate lateral movement over 10 cm per 50 ms step in eight runs. Start at 155 m on 458, then 19 and 258 m on 461, 262 m on 437 and 97 m on 687. Check the westbound return from 458 at the one-way entrance to 459 separately for conflicts with arriving traffic.

## Qifu 126 · 海晴居 and 名望天下

* [Walk with the neighbours](../index.html#survey/-613/183/90/-9/65/2.5). Two daytime walkers share the inner bands of the [round garden](haiqing-circle.md) at the same angular pace. A third follows the apartment walk east of the lawn. The paving follows the photographs and aerials. The people, schedules and clothing are imagined. Both browsers checked [5,760 foot positions](../tests/haiqing-people.cjs) per run including sidesteps. The three residents reuse the existing nearby groups, walking animation and distance limits. The garden view measured 519 draws on compact and 1,692 on full.
* Restored the [paired road markings](haiqing-corner.md), [booth planting and rail](haiqing-booth-garden.md) and [名望天下 refuge](mingwang.md). The refuge now supports walking on the bricks instead of dropping to the road beneath. Packed application growth over Q125 was 841 gzip bytes. The offline file grew by 6,048 bytes.
* Tests passed for solo trips through the southern bend. In a separate two-vehicle replay, cars starting 31 m out on 458 and 459 overlapped after 4.25 s when one turned back. Investigate yielding without changing the mapped directions. The eight abrupt steering steps remain for the next pass.

## Qifu 127 · 海晴居 and internal bends

* The [turnaround](haiqing-merge.md) keeps the mapped one-way entrance. The priority rule is a simulation choice. Photographs do not resolve how drivers actually yield here. The two-vehicle test checks arrival order, coach overhang and queue clearance.
* At the [palm entrance](haiqing-palm.md) the middle diagonal car and its pad sit 40 cm deeper in the same bay. This is a modelling adjustment for coach clearance. Keep the bay and the car in the same plan so the six reserved spaces still match. Shifting the car separately in a trial caused the entrance filter to drop it, changing subsequent car assignments. The new [drive check](../tests/haiqing-bays.cjs) covers its door, departure and exit.
* Traffic slows for five internal bends on 437, 458, 461 and 687. Coaches follow the fitted parking line on 458 between stations 143 and 172 and still check vehicles left by the player. Across 32 [bend replays](../tools/estate-bends.cjs) per profile, lateral steps above 10 cm fell from eight to zero. The largest was 9.1 cm per 50 ms. The smallest parked clearance was 8.2 cm. These are sampled planar envelopes.
* The [276 opposing passes](../tests/estate-oncoming.cjs) per profile showed no contact. Clearance is tight for two coaches on 458 near station 152 at 2.4 cm, and for parked vehicles on 687 near station 419 at 2.8 cm. Check these with staggered arrivals and wet braking next. The packed app grew by 485 gzip bytes and the offline build by 2,781 bytes over Q126.

## Qifu 128 · 名望天下, 福荫路 and three coach bends

* See the [three visitors at the courts](../index.html#survey/721.6/-663.9/345/-7/66/4.4). The [court plan](mingwang.md) supports the location. The conversation and stroll are imagined. Both profiles rendered all three with a 2.12 m minimum gap between the walker and the pair. The [2,162 clearance samples](../tests/mingwang-people.cjs) per browser include both passing sides.
* Restored the [window light and notices on 福荫路](fuyin-window.md) and the [海晴居 hydrant and rail tape](haiqing-palm.md) from adjacent May 2017 views. The sign brightness, poster artwork and striping are estimates. The 25.75 m and 22.25 m approaches passed in both browsers. The shop added two draws and 124 triangles in the full view, one draw and 122 triangles in the narrower compact view. Total packed application growth was 1,187 gzip bytes. Offline growth was 5,383 bytes.
* The [600 traffic runs](../tests/estate-oncoming.cjs) per profile include dry and wet surfaces, five arrival offsets, four car and coach combinations and three speed pairs at the three closest bends. The plane rectangles are conservative estimates. At [the western checkpoint](western-lane-bays.md) a staggered wet run exposed 0.38 cm overlap. The opposite coach now turns wider and the near coach changes line 30 cm later. The white roadster and its pad at the palm entrance moved 28 cm deeper. The two 天湖路 cars moved 15 and 3 cm towards the kerb. Positions are fitted to the available space, not measured stall coordinates.

| Bend and station | Moving gap before → after | Parked gap before → after |
| --- | --- | --- |
| Western loop 20 at 1280 | −0.38 → 8.95 cm | 3.10 → 6.02 cm |
| 海晴居 458 at 152 | 2.05 → 9.63 cm | 0.87 → 28.25 cm |
| 祈福天湖路 687 at 419 | 1.48 → 8.94 cm | 2.18 → 7.91 cm |

* A further compact timing sweep flagged 0.43 cm between moving vehicles at station 360 on road 245, then 1.08 cm at 162 on 437 and 2.79 cm at 26 on 67. Investigate those stations with the same five arrival offsets. Check the parallel parking on 458 at 189 separately. Its smallest sampled parked gap was 3.25 cm.

## Qifu 129 · Three street frontages and passing coaches

* The [Gate 3 arcade](wonderland-cave.md) has three separate brass-lettered canopies, two pendant lights and the blue 90 plate visible in November 2019. The current facade is straight where the actual corner curves. Both browser profiles completed the 221.88 m walking loop. The [福华路 corner opposite Gate 2](fuhua-gate.md#across-鸿福路-from-gate-2) has the planted return, camera and restriction sign seen in the 2021–22 imagery. The path test covered 36.77 m.
* At [the booth opposite the hospital](hongfu-kiosk.md) the short link drops gradually from the pavement to the grass-side path. The largest step fell from 26 cm to 6.43 cm over the sampled route. Both profiles checked 243 points including the daytime visitor. The booth proportions, path endpoint and visitor are estimates.
* [Opposing traffic](../tests/estate-oncoming.cjs) now includes staggered wet and dry passes at seven more stations, with longer offsets at 海晴居. All 1,428 runs passed in each profile. Minimum vehicle separation rose from 0.43 to 12.61 cm at 360 on 福华路, 1.08 to 6.57 cm at 162 on 437 and 2.79 to 9.78 cm at 26 on 鸿福路. At 189 on 海晴居 the 14 m offset exposed a coach overlap during development. The minimum moving gap across all 192 cases there now measures 7.91 cm. The parallel parked row kept 6.54 cm clearance. These figures use projected rectangles.
* The [tyre test](../tests/coach-tyres.test.mjs) follows the through lines at five bends in both directions and seven speed settings. It checks the outer edges of the tyres at the front and rear axles against road width. The 346 district departures passed on both profiles. The packed app grew by 1,307 gzip bytes and the offline build by 8,627 bytes.
* A separate compact stress test at 437 station 249 and 687 station 98 tried 20 offsets per station (±5 through ±14 m, integer steps), all four body combinations, three speed pairs, dry and wet. It found 18 and 9 projected overlaps respectively in 480 runs each. Reproduce with the same through plans as the opposing test. The worst on 437 used a forward saloon and reverse coach, dry, both at 6 m/s, offset −13 m (27.38 cm overlap). On 687 both were coaches at 4.5 m/s, wet, offset +13 m (18.86 cm overlap). Check the sharper turns near 261.64 and 97.32 m, including rear wheels crossing the kerb. Preserve both through routes and test yielding where the available width is insufficient.

## Qifu 130 · Gate 3, 天湖居 and the bird court

* Two [Gate 3 visitors](gate-three-people.md) walk together along the restaurant windows beyond the bollards. The pair appear in November 2019 street imagery. Their pace and turning points are estimates. They stayed at least 83 cm apart across 3,840 positions per browser.
* Follow the [curved entrance path](tianhu.md) beside six chained stone posts. The largest step on the 17.77 m walk fell from 17.23 to 12.51 cm. The May 2017 view shows 福祥路 on the branch. The present name and direction are unresolved, so the existing two-way link remains.
* At the [bird court](mingwang-lamp.md), three December 2022 views support the split lamp crown and lower arm. Heights and fittings are estimates. The lamp adds 264 triangles and no extra draw calls in the reverse view.
* The [opposing traffic replay](../tests/estate-oncoming.cjs) passed 2,772 encounters per browser. Minimum vehicle gaps at the two previously failing bends were 11.94 cm on 437 and 33.28 cm on 687. On 环湖北路 the closest parked car cleared by 10.23 cm. Four [福怡路 passes](../tests/fuyi-curve-traffic.cjs) cleared by at least 48 cm.
* The [bend scan](../tools/estate-bends.cjs) with `--meet` found zero overlaps with parked vehicles in 425 runs per browser, down from 13. Six projected conflicts remain near the ends of 457, 458 and 1049. This comparison ignores arrival time and yielding. One lateral step over 10 cm remains on 458 near station 176.
* Desktop Chromium and compact WebKit each exercised 346 departures and drove the standalone build. The offline file is 33,810,464 bytes (+8,224). The gzip app bundle is 3,184,582 bytes (+1,850).
* A separate compact replay seeded opposing vehicles at 457/223, 458/10 and 1049/383. Across 504 trials per station (including repeated synchronous starts) no contact occurred before either vehicle reversed or left the road. Minimum gaps were 8, 18 and 27 cm respectively. Test the actual turn and departure from each end next, especially the last 4 m of 457.

## Qifu 131 · North bank, 倚云居, Gate 3 and turning traffic

* Two people walk past the [red lakeside shade](north-trail-people.md) on 环湖北路. The 2 May 2017 western view shows their tops. The route and timing are estimates. Each profile cleared 3,840 positions and the 418.69 m return walk. The pair uses two extra draw calls in the close view.
* At [倚云居 booth 129](yiyun-street.md), three reflective bands mark the scooter rail seen from both directions on 3 May 2017. The rail costs 96 triangles with the existing batches. Both profiles cleared all ten hillside departures.
* At [祈福食街 Gate 3](wonderland-cave.md), look between 90 and 86 for the 88 plate, hanging globe and hatch from 4 November 2019. Removing internal faces from the lane dividers and simplifying the globes saved 156 triangles overall. Both profiles cleared the 221.88 m walk.
* The previous sweep overlays both directions independently. On the graph, 457 feeds one-way 459, 458 turns back on itself and 1049 joins road 20 at the west checkpoint. The [live replay](../tests/estate-follow.cjs) follows both vehicles until each clears its turn by 20 m. With the old following rule the compact baseline overlapped in 18, 46 and 8 of 48 cases respectively. Measuring along the shared route cleared all 144 on both profiles.
* The [west checkpoint](../west-turn.js) also has two crossing turns. The compact probe had 41 contacts in 112 runs before the priority rule. A departing vehicle now waits for the incoming vehicle unless already committed. Both profiles cleared all 112 crossing tests with at least 29 cm between bodies. These are game traffic rules inferred from the layout. They do not establish posted priority.
* Through traffic on 20 uses the same conflict area. Before adding that movement to the priority check, the compact replay recorded 21 contacts in 48 merges. Both profiles now clear all 48, bringing the combined replay to 304 passes each. Keep testing longer queues and the opposite approach separately. The current replay only pairs two vehicles.
* The offline build is 33,816,841 bytes (+6,377). The gzip app and shared chunk increased by 878 and 172 bytes respectively. Both profiles drove the standalone file.

## Qifu 132 · The south bank, 鸿福路 and 月明轩

* At the [south-bank sail gate](lake-sail-gate.md), the notice sits in front of the palm on the western lawn. Only the large 2 is clear in the May 2017 panels. Smaller marks are schematic. The sign adds 74 triangles and uses the existing metal batch. The pavement and deck walk covered 77.48 m on each profile.
* The [four orange columns](hongfu-kiosk.md) beside the hospital booth follow the December 2022 imagery. The lettering is readable across two panels. All four share one texture. Their spacing and height are estimates. The [compact view from farther back](../index.html#survey/-184.8/-595/179/-1/69/1.82) shows all four.
* Follow the [uphill footway](yue-stop.md) beside the striped chain posts seen in May 2017. The 19.02 m return walk tested both directions and the road edge. The precise sag and position are estimates.
* The [four-vehicle replay](../tests/estate-queues.cjs) pairs two vehicles on each arm. A turning coach and its follower overlapped in 12 of 84 compact baseline runs at the west checkpoint. Following by road distance keeps the gap while the coach swings out of view. When both vehicles turn, the follower also tracks the lead vehicle onto 1049. The tests cover dry and wet roads, both update orders, three starting offsets, all four turn combinations on road 20 and seven vehicle mixes including paired coaches.
* On desktop, two stationary neighbours at station 384 blocked the last step of a pedestrian crossing at 384.12 on 1049. The walker stopped 87 cm beyond the kerb. The [placement rule](../life.js) now keeps the midpoint of a stationary pair at least 1.5 m from the zebra. The 42 cm offset of each person and 70 cm avoidance radius fit inside that margin. The [regression test](../tests/pedestrian-crossings.test.mjs) checks both approaches. The active crossing still holds traffic until the walker has fully cleared it.
* The compact four-vehicle test came closest to a parked car at (−1116, −9.4). A separate probe moved the starting points by −6 to +6 m in one-metre increments. The tightest pass was 4.81 cm at station 1274.9 on road 20. Review this coach line together with opposing traffic and the opposite approach to the junction.
* The standalone file is 33,822,247 bytes (+5,406 bytes). The gzip app and shared chunk grew by 1,279 and 7 bytes respectively.
* Desktop Chromium and compact WebKit each cleared 336 west checkpoint queues, 84 海晴居 queues, 304 pair encounters and 22 divided-road crossing trips. The slowest group took 52.3 seconds to travel 20 m beyond the merge. The smallest moving gap was 14.6 cm. The junction planner also permits 20 in the reverse direction to turn onto 1049 and 1049 to leave in that direction. These two movements still need their own queue replays.

## Qifu 133 · West checkpoint, kindergarten, 福临路 and 祈福食街

* At the [kindergarten easels](rear-walk.md), open spring clips and stacked sheets follow the April 2025 open-day photo. The location remains estimated. The graduation film shows a different walkway. Both profiles covered the 216.94 m dormitory route and the easels use ten fewer triangles.
* A [red step-through bicycle](fulin-road.md) leans beside the eastern bench. Two May 2017 panels support its position. Both profiles covered the 1,207 m return walk. The bicycle shares the existing material batch.
* Two people stop at the [three menu boards](wonderland-dining.md). The boards appear in December 2022 imagery. Their visitors are inferred. Matching the walking height to the raised promenade removed a 9.8 cm discrepancy. Both profiles cleared 281 aisle samples and a 33.46 m walk.
* The [west checkpoint](western-lane-bays.md) now accounts for both directions on road 20. Both browsers cleared 800 pair scenarios and the 420 four-vehicle queue scenarios. The queues still need a combined test with simultaneous traffic arriving from all three arms.
* The standalone file is 33,825,839 bytes (+3,592). The compressed app grew by 665 bytes. The shared chunk is unchanged.

## Qifu 134 · People at 小广场, 祈福湖 and 祈福缤纷世界

* Five more people share the existing character models. Two [cross the International forecourt](school-life-134.md) and two [talk at Wuu’s display](mall-life-134.md). A [second lakeside walker](pavilion-life-134.md) takes the far edge of the sand while the red-shirted visitor walks the near edge. Routes and schedules are inferred. The school doors, restaurant approach and pavilion crossing stay open.
* Inside the [International lobby](grad-backgrounds.md), the case seams, sofa rails and column notice follow adjacent graduation-film frames. Along the [south bank](lake-forecourt.md) and at [晓峰园](xiaofeng-street.md), the marker and hooded fixture use adjacent 2017 views. The fixture’s function remains uncertain.
* Moving vehicles and pedestrians reuse the camera planes until the view or projection changes. A local 12-batch benchmark took 19.3 ms instead of 28.7 ms for 15,000 cycles (median of nine runs). This measures visibility work alone. Thirty desktop and mobile comparisons against uncropped crowds and traffic showed no pixel differences.
* The offline HTML is 33,833,087 bytes (+7,248). The compressed app is 3,188,606 bytes (+1,202). The shared chunk is unchanged.
* At the [west checkpoint](western-lane-bays.md), a coach turning out of 1049 needs more space on the increasing-station approach. The waiting point is now 22 m back. Both directions and the side exit use the same right-of-way boundaries to prevent circular waits. Each browser cleared 800 pairs and 1,344 three-arm encounters including rain and reversed update order. Minimum simulated clearance to another moving body was 13 cm in the three-arm test. Longer simultaneous queues on all three arms and uneven time steps remain untested.

## Qifu 135 · Details along the three walking routes

* Matched four [International entrance grilles](international-wing.md) to the 2019 film, four west-facing [pavilion lamps](pavilion-lamps.md) to three May 2017 angles and two red [Wuu cabinets](wuu-case.md) to January 2021 imagery. The positions of the grilles, light spread and hidden left cabinet grooves are estimates.
* Both browser profiles passed the 63.84 m lobby, 32.78 m pavilion and 19.84 m shop walks. The entrance uses 32 fewer triangles and the two cabinets save 60. The pavilion brackets use the existing material batches.
* Moving scooters now send just the occupied rows for body and helmet transforms, paint and plate IDs. With one rider and trim, those five streams specify 156 bytes per update instead of the full 936 bytes on touch or 2,184 on desktop. Empty frames queue no new updates for those streams. The offline HTML is 33,835,215 bytes (+2,128). The compressed app is 3,188,934 bytes (+328).

## Qifu 136 · Four anniversary photographs from Clifford School

* [Reception](reception-136.md) has two skirted desks, four visitors and volunteers in total, award panels and larger tiles. Both approaches into the reading hall stay open.
* The [lawn arcade](lawn-136.md) has lighter planting above the walk and a red hydrant beside the pots. The [dining hall](dining-136.md) uses blue-backed chairs, blue-framed notices and recessed ceiling units.
* The [anniversary courtyard](school-atrium.md#thirtieth-anniversary-courtyard) adds a crosswise carpet and rows of flags and teacher displays. The room still uses 11 batches and the same texture sizes. Omitting hidden window bar ends brings the room from 18,828 to 18,618 triangles including the event setup.
* The four photo locations are inferred from the existing campus model, school galleries and films. The photographs establish the appearance of the displays and finishes. Their dates, orientation and exact dimensions remain uncertain.
* The standalone build is 33,849,693 bytes (+14,478). The compressed app is 3,192,139 bytes (+3,205). The shared chunk is unchanged. The original photos are excluded from the download.

## Qifu 137 · School anniversary details

* The [reception plant](reception-136.md) sits by the left bank of plaques, with a bottle on the opposite desk. The [arcade hedge](lawn-136.md) curves around the tree roots and leaves the hydrant in view. The [dining hall](dining-136.md) has a stack of six spare chairs. The exact count is estimated.
* Across the [courtyard](school-atrium.md), the 204 flags follow the cable slopes. Their shadows and those of the teacher displays are painted onto the tiles and carpet during construction. The 80.27 m return walk passed in both browsers with 21,294 triangles and 19 draws on desktop, 20,914 and 15 on mobile. The 12 cable supports add 96 triangles without adding draw calls.
* The compressed app is 3,192,638 bytes (+499). The standalone file is 33,853,229 bytes (+3,536). The shared chunk is unchanged.

## Qifu 138 · 西区, 倚云居, 半山臻品 and 环湖北路

* A dark pivot and inset markings match the [倚云居 barrier](yiyun-street.md#the-raised-boom-at-booth-129) in May 2017. Both profiles cleared ten hillside departures. The single boom saves 64 triangles.
* The [半山臻品 entrance](banshan-evidence.md) uses a skyline and forest based on the 2022 launch image. Later aerials confirm the setting, but the current mural is unverified. Both browsers completed the 971.60 m east walk.
* Two [north shore notices](lake-north.md) stand behind the mirror. Their markings are schematic. Both browsers completed the 418.69 m path with a maximum step under 4 cm.
* The [western loop replay](western-lane-bays.md#two-vehicles-on-each-of-the-three-arms) now tests simultaneous queues on three approaches. The original six-vehicle test exposed a circular wait and a braking gap on the bend. The revised rules account for the first opposing turn and the queue hidden by the bend.
* The offline build is 33,858,221 bytes (+4,992). The gzip app is 3,193,683 bytes (+1,045), and the gzip shared chunk is 34,580 bytes (+7).

## Desktop planting and parking at the northern entrances

The desktop game used to discard the object lists from the hospital, northern approaches and metro when it finished assembling the scene. The builders now pass their objects to the same final list as the lake. Of 2,220 instances in the discarded lists, 21 lie outside the estate polygon. The full build leaves those out. It restores 2,157 trees, palms and shrubs, six streetlights and 36 cars.

The [July 2024 hospital visitor map](https://www.clifford-hospital.org/vancheerfile/Images/2024/7/20240729114128103.jpg) marks parking north of buildings 1 and 2 and near the southern entrances. See the [street views of the hospital entrances](hospital-entries.md), [C区 evidence](cqu-evidence.md) and [福华路 junction](fuhua-junction.md) for the surrounding streets. The counts above describe game objects. The exact planting positions, occupied bays, car makes and colours are inferred.

The [scene check](../tests/landmark-items.cjs) found an unobstructed approach to each restored car in desktop Chromium and mobile WebKit. It also checks the hospital palms, residential trees, lamp and metro planting in the final spatial index. A desktop comparison retained the coordinates, models and paint of all 8,491 previously parked cars. The game completed the 4,541 m [福华路 walk](../tests/fuhua-rows-walk.cjs), 1,207 m [福临路 walk](../tests/fulin-walk.cjs), 38 [C区 departures](../tests/cqu-departures.cjs) and 12 [hospital aisle departures](../tests/hospital-aisle-drive.cjs) in both browsers.

In the [hospital gate view](../index.html#hospitalgate) the desktop draw count held at 677. Submitted triangles rose from 3,386,964 to 3,398,488. The four runtime modules grew by 98 gzip bytes combined, using the existing geometry and textures.

### From guide cameras to walking paths

The guide keeps its photographic viewpoints. In twelve views the normal four-metre search did not find a walking surface. The chosen starts and headings are gameplay estimates based on the following modelled approaches.

* From the two [upper canal views](club-canal-lights.md), Walk uses the same dry eastern bank as the lower canal photographs. Both [Elite play strip views](elite-kindergarten.md) open on the 福宁路 footway outside the closed gate.
* At 青怡居, start beside the [play tower](qingyi-play.md), on the [garden lawn](qingyi-garden-bed.md) or on the east side of the [kettle fountain ring](qingyi-circle.md). The [Mingjia mural](mingjia-evidence.md) uses the approach from road 268.
* The [court post](school-court-edge.md) uses the sideline south of the fitting. The [lake lawn](lake-forecourt.md) uses path 713. At Wonderland, use the northern approach to the [silver basin](wonderland-basin.md) or the south edge of the [flower court](wonderland-model.md).

The [placement audit](../tests/survey-walk.cjs) checks these twelve starts against obstacles and the estate outline, then walks forward for 0.6 seconds from each. It counts the two lenses at one 康怡雅园 camera as separate views of one pavement start. The north shore shelter shows the place name above the lake name, as on the other lake walks.
