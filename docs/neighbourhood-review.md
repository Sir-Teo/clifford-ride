# Neighbourhood layout review

[Look out from the balcony](https://teozeng.dev/clifford-ride/#garden), [inspect the junction](https://teozeng.dev/clifford-ride/layout.html#corner) or [open the map](https://teozeng.dev/clifford-ride/). The 3D scene combines observations from several dates. The original map export stays intact, so the runtime changes can be checked against the starting outlines.

## Overhead comparison

The [comparison viewer](https://teozeng.dev/clifford-ride/layout.html) shows two versions of the game at the same scale. Drag the divider across **District** to compare the streets. Switch to **Estate** to see where the district sits relative to the lake and main roundabout. Both sides are rendered from game data.

[Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) was inspected at neighbourhood and street scales. The game uses metres east and south from its OpenStreetMap origin. [The plan renderer](../tools/layout_overview.py) places the corrected model on a north-up XYZ grid. It reads local data only. It never downloads or embeds the reference image. Roof outlines, tree centres and road centre lines have different tolerances. A leaning tower in aerial photography can put a roof well away from its ground-floor position.

Run these commands from the project root with Python, Pillow and Node.

```sh
python3 -B tools/layout_overview.py district.png
python3 -B tools/layout_overview.py xueyuan.png --tiles 17 106795 56938 3 4 --scale 2
python3 -B tools/layout_overview.py garden.png --tiles 18 213592 113878 2 6 --no-zones
```

Use the main roundabout, the lake and island, the east side of the sports field, and the two ends of 学院路 to check orientation before comparing an individual roof. The tree symbols indicate coverage. They omit some ornamental planting and do not encode the full crown size.

| Area | What changed | Remaining uncertainty |
|---|---|---|
| [湖畔豪庭](hupan.md) | [Compare the two rows](https://teozeng.dev/clifford-ride/layout.html#hupan). Rebuilt 78 villas, 46 pools and ten transverse paths on 豪景西路. | Individual plots and pools are estimated. Four path axes come from the map. |
| [绿怡花园](garden-lane.md) | Replaced 49 generic terrace outlines with 136 modelled roofs in 25 rows. The seven rows south of [九街](https://teozeng.dev/clifford-ride/#ride9) have four wide, shared roofs each. Farther north the upper terraces follow the bends in the narrower roof ridges. | A roof can cover several households. Only the featured entrance is labelled. |
| [十八街 junction](https://teozeng.dev/clifford-ride/layout.html#corner) | Moved the shared junctions on 十七街, 十八街 and 十九街. The featured villa sits south of 十八街. The corner plan shows three cars at different angles. | Gate direction, parking positions and the fence line are estimates. |
| [South D区](dqu-south.md) | Added 16 housing sections opposite the last mapped rows. | The labels S01–S16 identify estimated sections. |
| [福宁路 schools](yuxian-evidence.md) | Rebuilt the classroom courtyards, gym, running track and three kindergarten wings. | Heights, the last driveway bend and the exact gate positions are approximate. |
| [Clifford School](academy.md) | [Ride through the north entrance](https://teozeng.dev/clifford-ride/#academy) or [compare the campus](https://teozeng.dev/clifford-ride/layout.html#academy). Opened school and dormitory courtyards, rebuilt the poolside stand and added three entrances facing the lawn. | International wing identification, equipment and heights are provisional. |
| [School garage](school-garage.md) | Raised the pitch over the garage, separated the ramps on 学院路 and added the entrance canopy opposite 十八街 using [Baidu Panorama](https://map.baidu.com/@12616811.2,2611933.44,19z#panoid=09004800122212280820411236P&panotype=street&heading=178.54&pitch=0&l=19&tn=B_NORMAL_MAP). | The garage openings use relative map offsets. The actual curb edges may differ. |
| [湖景居](hujing-evidence.md) | Reconstructed 85 back-to-back terrace pairs, surveyed 732 roof halves and fitted nine northern houses to the view from 绿怡南路. | Stair assignments, roof cover heights and parking are estimates. The listing counts eight northern buildings. |
| [倚湖湾 and 天湖居](shore-evidence.md) | Added the seven low blocks across 倚湖路, the curved clubhouse, both garden pools and the low glazed entrance at 天湖居. | Four levels at the entrance and the extent of the rooftop rooms at 倚湖湾 are estimates. Trees hide stretches of both pool edges. |
| [迎风阁 and 倚云居](breeze-evidence.md) | [Compare the two gardens](https://teozeng.dev/clifford-ride/layout.html#breeze). Added the projecting bays and roof frames on 14 towers, two stone signs, the planted island and the crossing between the western basins. | Floor counts, sign locations and pool levels are estimates. |
| [E区 and 翠湖居](equ-evidence.md) | Traced 24 long roofs and 44 apartment blocks, with entrances and paths following the slope. | Directories list 45 apartment blocks. The extra location and exact plot boundaries are unresolved. |
| [A区](aqu-evidence.md) | Traced 13 strips of terraces and rebuilt the signed corners on 福祥八街 and 福祥十街. | The 163 roof groups suggest 1,035 homes. Party walls, entrances and unmarked end lots remain estimates. |
| [B区](bqu-evidence.md) | Rebuilt eleven strips between 福华路 and 福临路 and placed the two signs on 福临十一街. | The aerial suggests 293 roof groups. The 738 entrances and individual renovations are estimates. |
| [C区](cqu-evidence.md) | Rebuilt 21 strips of terraces and placed the arches on different floors along 福华十一街 and 福华二十二街. | Roof repeats suggest 590 stairs. The tree cover obscures some southern roof edges. |
| [鸿福路 and 绿怡十五街](hongfu-site.md) | Modelled a construction pit near the kindergarten and a separate four-storey apartment block at No. 25. | The construction stage follows the overhead image. The apartment finishes follow nearby buildings. |
| [半山臻品](banshan-evidence.md) | Three rotated hillside towers and stepped walks east of 福宁路. | The terrace details and swan fountain draw on a developer illustration. |
| [West of the school](west-fronts.md) | Five roof outlines along the access road, the covered yard and the low hall south of two circular basins. | The west façade follows a 2019 photograph. Heights and building uses are uncertain. |
| [晓峰园](xiaofeng.md) | [Ride downhill](https://teozeng.dev/clifford-ride/#xiaofeng) past the five towers, curved balconies, open roof frames and the approach to the garden. | The listings disagree on height. All five use 31 floors and the clearest outline from the north row. |
| [A, B and C terrace façades](../abc-mosaic.js) | Varied the placement of grout and weathering across 2,363 homes using a shared tile material. | The wear patterns are generated. |
| [绿怡居 and 翠怡居 roof edges](../qinglu-elevation.js) | Closed the exposed ends of the tiled strips on 422 blocks. | The small plaster end faces follow the inferred roof profile. |
| [Hillside foundations](../hillside-base.js) | Added joints and louvred vents to exposed bases on 127 walk-ups in 青怡居, 翠怡居, 蝶舞轩 and 康怡居. | Vent positions and finishes are inferred from the game terrain. |
| [祈福倚湖湾幼儿园](lakeside-kindergarten.md) | [Ride to the gate](https://teozeng.dev/clifford-ride/#lakeside) and turn into the blue court beneath the open galleries. | School photos show the gate and lobby. Their precise locations and the terrace grade are inferred. |
| [Upper court on 倚湖街](east-court.md) | [Compare the stepped roof and striped pitch](https://teozeng.dev/clifford-ride/layout.html#yihu). | Three teaching levels and blue gallery columns follow the garden photograph. Occupant unconfirmed. |
| [半山会所](crescent-club.md) | [Approach the white shop wing](https://teozeng.dev/clifford-ride/#crescent) and the two raised pool terraces. | The 2017 street view and overhead imagery show shops on the site of the earlier dome. Current tenants are unverified. |
| [Clifford Hospital](hospital.md) | [Ride past the two north entrances](https://teozeng.dev/clifford-ride/#hospital) or [compare the forecourts](https://teozeng.dev/clifford-ride/layout.html#hospital). The canopy on the curved front of [No. 1](hospital-west.md) spans the drive. A two-tier fountain faces the steps at No. 2. | The western basins, canopy depths and steps are estimates. Corridor locations remain unresolved. |
| [祈福名望天下](mingwang.md) | [Ride to 5座](https://teozeng.dev/clifford-ride/#mingwang) or [compare the shopping levels](https://teozeng.dev/clifford-ride/layout.html#mingwang). The 2024 plan identifies five tower heights, the L-shaped wing, four connections and two open courts. | Shop tenants, paving, blue channels, railings and the 4.8 m court depth are estimates. |
| [原祈福巴士总站](oldyard.md) | [Follow the north access lane](https://teozeng.dev/clifford-ride/#busyard) or [compare the yard](https://teozeng.dev/clifford-ride/layout.html#busyard). The April 2025 imagery shows three covers meeting an eastern gallery and an open apron where the coaches used to stand. | Roof heights, piers, the plaza screen and stairs are approximate. Current use of the site is unconfirmed. |
| [祈福集团中心](office.md) | [Ride under the crossing](https://teozeng.dev/clifford-ride/#office) or [compare the site plans](https://teozeng.dev/clifford-ride/layout.html#office). The city certificate gives 23 floors. A lower wing extends to the hotel beside a garden with a gold leaf fountain. | The bridge span, heights and exact position of the entrance are estimates. |
| [交通中心](transport-roof.md) | [Ride beneath the Mingwang link](https://teozeng.dev/clifford-ride/#terminal). [Compare the two galleries](https://teozeng.dev/clifford-ride/layout.html#terminal), roof equipment and loading bays. | Gallery dimensions, the eastern roof level and the reflected skyline are estimates. |
| [祈福新邨学校](estates-school.md) | [Compare eleven buildings](https://teozeng.dev/clifford-ride/layout.html#estates), the circular garden, covered walks, four light wells and the track. | The placement of the photographed façade, gate details and most heights are inferred. |
| [祈福文化会所网球场](culture-club.md) | [Approach the pool, tennis courts and basketball courts](https://teozeng.dev/clifford-ride/#culture) from 福华七街. | Hall uses, elevations and entrance positions are estimates. |
| [毓秀小学](yuxiu-evidence.md) | [Compare the five-storey school and sports ground](https://teozeng.dev/clifford-ride/layout.html#yuxiu). The drive climbs east to the gate, with four basketball courts to its south. | The gate, courtyard sculpture and gallery above the southern entrance are inferred. |
| [祈福半山幼儿园](hilltop.md) | Added the stepped three-storey bar, shorter rear building, covered court and two play terraces on the hill. | The smaller building’s height and terrace levels are provisional. |
| [祈福名家幼儿园](mingjia-evidence.md) | Four roofs follow the slope around two open courts near the Hongfu Road works. | Two west views support the entrance orientation. The door offset, second blue bay and heights behind them remain uncertain. |
| [祈福水上世界](water-club.md) | [Ride under the footbridge](https://teozeng.dev/clifford-ride/#club) past the clock. [Compare the plans](https://teozeng.dev/clifford-ride/layout.html#club) for the north hall, four roof courts, [pool](https://teozeng.dev/clifford-ride/#waterpark) and retail wings under 1座 and 2座. | Clock position, flume heights, planting, water depths and the current court covering remain uncertain. |
| [康怡一街](kangyi-infill.md) | Added the two missing long roofs and stair projections beside 湖景一街. | Six levels are estimated. The addresses and uses remain unknown. |
| [祈福消防救援站](fire-station.md) | Added the missing three-storey station, west-facing bays, sloping yard and basketball court. | The site boundary covers the whole compound. The roof outline is estimated separately. |
| [Neighbouring hall](service-hall.md) | Replaced a six-storey apartment east of the station with a two-storey building and ramp. | Its identification as a community facility is provisional. |
| [湖景一街 garden path](lake-street.md) | [Ride to the pale L](https://teozeng.dev/clifford-ride/#hujing1) and explore the curved walk beside four cross paths. [Compare the nearby rows](https://teozeng.dev/clifford-ride/layout.html#hujing). | The lower roof, entrance and storey counts are inferred. The building’s use is unknown. |
| [祈福名都](mingdu-evidence.md) | Eleven towers, the shop row, two gate roofs and a crescent-and-star court. | Storey counts, opening sizes and retail divisions are provisional. The visible blue square has no assumed waterline. |
| [活力花园](huoli-garden.md) | Rebuilt twelve elevations, the south gate, the island and the footbridge between the two mapped basins. | The heights of the bridge and individual trellises, planting and the elephant locations are estimates. |
| [Covered yard north of 活力花园](vehicle-yard.md) | [Ride to the folded roofs](https://teozeng.dev/clifford-ride/#yard) or [compare the area](https://teozeng.dev/clifford-ride/layout.html#huoli). The lane between the canopies stays open in the game. | Roof heights, vehicles and steelwork are inferred. Real-world access is unverified. |
| [活力花园二期](huoli-layout.md) | Refined the two 33-storey towers, added the eastern gate and kept the lower northern annex. | The ground outlines and apartment entries are estimated. The annex use is unknown. |

Newer buildings and roads may be missing from older imagery. In particular, building work around the metro and the streets outside the estate still need independent checks. The comparison did not establish a surveyed boundary for 绿怡花园18街2号.

## Video reference index

Start future aerial checks with [中山珠海Andy仔房產](https://space.bilibili.com/1601899458). The [Bilibili reference index](bilibili-references.md) records what is visible in the public previews. In the 绿怡花园 sequence, compare [the roof groups around 00:25](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=25) with [the school track around 01:00](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=60). The camera turns during the flight. Use the track to check which side of the road the villas occupy.

The following YouTube chapters and listings helped identify which parts of the estate to compare. Direct playback was unavailable during the review. The timestamps are from the publishers, and no measurements were taken from unverified frames.

| Reference | Useful sections |
|---|---|
| [Clifford Estates neighbourhood guide](https://www.youtube.com/watch?v=s570IXP_jMo&t=310s) | School and education, 05:10 |
| [祈福醫院](https://www.youtube.com/watch?v=Pa2zZhglWUs&t=638s) | Neighbourhood aerial, 10:38 · [site model, 18:45](https://www.youtube.com/watch?v=Pa2zZhglWUs&t=1125s) · [covered walkway, 39:21](https://www.youtube.com/watch?v=Pa2zZhglWUs&t=2361s) |
| [Care residence](https://www.youtube.com/watch?v=OdzwH3zsPG0&t=226s) | Aerial, 03:46 · [building, 11:24](https://www.youtube.com/watch?v=OdzwH3zsPG0&t=684s) |
| [祈福繽紛世界](https://www.youtube.com/watch?v=hzVJu-kRDCA&t=589s) | Plaza walk, 09:49 · [main gate, 22:03](https://www.youtube.com/watch?v=hzVJu-kRDCA&t=1323s) |
| Residential areas | [活力花園](https://www.youtube.com/watch?v=KOthmOSCPDY) · [青怡居](https://www.youtube.com/watch?v=KLUIBBCgL94) · [dock and streets](https://www.youtube.com/watch?v=NRebb22j5o8) |

The film uses the 3D models and a new instrumental soundtrack. The public links and reference photographs are separate from the rendered footage.
