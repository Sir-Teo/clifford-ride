# 祈福·半山臻品

## Site and height

[南方网's launch report](https://news.southcn.com/node_810c33d731/9ecd05e0ca.shtml) identifies three towers and describes two lifts serving four apartments per landing in the first release. [House730](https://www.house730.com/greater-bay-area-9726/) describes three southwest-facing towers with 32–33 floors, a raised garden and two balconies per flat. The listing gives no per-tower height assignment. [The elevation model](../banshan-fronts.js) retains the export's 32 levels on each of the three clockwise outlines. A standard 3.1 m game storey puts the main roof 99.2 m above the upper landing. This is a rendering estimate.

| Export record | Label | Approach in the game | Long northeast wall |
| --- | --- | --- | --- |
| 1138 | 3栋 | Northwest return facing the school grounds | 25.7 m |
| 1139 | 1栋 | Northwest return near the end of 福宁路 | 25.7 m |
| 1140 | 2栋 | Southeast return facing the outside road | 25.8 m |

The footprints and labels come from the game's OpenStreetMap export (© OpenStreetMap contributors, ODbL). The three plans rotate with the hillside. Each has a projecting 19.7–19.8 m southwest face, a broader northeast face and four short side walls. The model checks the complete outline, label, use, zone and storey count before applying the elevation.

## From the street

- The clearest [photograph beside 毓贤学校](https://img.house730.com/2023/05/16/8797e7e5b29f4d249ab6a4b0906defc2.jpeg?x-oss-process=style/1080xauto_f2.webp) shows a white shaft divided by narrow dark vertical strips, recessed balconies on either side, horizontal openings on the end wall and open frames at the top. The game places this composition on the long northeast face based on the angle from the school. Applying it to all three towers assumes a repeated plan. The [group overview](https://img.house730.com/2023/05/16/015edf81a6134c9f8c4cbaed7bf413ed.jpeg?x-oss-process=style/1080xauto_f2.webp) helps compare the silhouettes.
- [Launch coverage](https://www.sohu.com/a/587341640_100116740) describes L-shaped glazing and dual balconies. The [two-bedroom plan](https://img.house730.com/2023/05/16/2a589fe189df4805ae9ebbbeac39808e.jpeg?x-oss-process=style/1080xauto_f2.webp) and [larger flat](https://img.house730.com/2023/05/16/bd6eca51811c4ee298aeea9abe833c3b.jpeg?x-oss-process=style/1080xauto_f2.webp) show living-room balconies, corner bedroom panes and smaller utility spaces. The game assigns two larger stacks on each long face and four narrower stacks on the returns. The precise arrangement, metalwork, condenser locations, room lighting and roof dimensions are inferred.
- The [entry illustration](https://img.house730.com/2023/05/16/739ab2d46ad149369e1e0e1c590c954c.jpeg?x-oss-process=style/1080xauto_f2.webp) depicts steps and water features. Launch materials describe a garden approximately 11 m above its surroundings. That figure does not establish a second height increment at the tower footings. The model follows local game terrain, which already falls across the sites, with the existing lobby algorithm setting the entrance grade. The exact doors and underground levels are unresolved.

[Node checks](../tests/banshan-fronts.test.mjs) cover outline matching, balcony and corner-window stacks, roof support, face orientation, ground, kerbs and lobby clearance. Run `node --test tests/banshan-fronts.test.mjs`.

## Garden and approaches

[The hillside garden](../banshan-garden.js) follows the light paving around the outside of the three towers and the terracotta-coloured paths between 2栋 and 3栋. Their general alignment and the stepped northern court were read from [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) at zoom 19. The game uses its own paving and geometry. Tree cover, tower shadows and apparent roof displacement make the connections to the lobbies approximate.

Two approaches lead from the eastern pavement and turning head of 福宁路. A pedestrian loop serves all three existing entrance aprons, leaving the covered school entrance and sports courts clear. The pale and rose walks follow the local terrain. Planted circular retaining beds keep their crowns level across the slope. The northern garden has two stone terraces connected by broad shallow steps, a smaller flight towards the lower path and open slatted shelters.

The paired brass swans, small ornamental basin and warm-coloured pergolas interpret the [project illustration](https://img.house730.com/2023/05/16/739ab2d46ad149369e1e0e1c590c954c.jpeg?x-oss-process=style/1080xauto_f2.webp) and the [launch description of a swan water garden](https://www.sohu.com/a/587341640_100116740). Neither source establishes the as-built basin position or status. Bed shapes, planting, lettering and step dimensions are design estimates. The shared ground surface remains unchanged.

[The garden tests](../tests/banshan-garden.test.mjs) check paths at the three landings, school and roadway clearance, stair heights and planting positions against the game terrain.

## From 福宁路 to the three entrance doors

[Start at the garden](../index.html#survey/1180/243/88/-4/66/2.3), cross the timber-shaded court, then follow the pale paths to [1栋](../index.html#survey/1179/277/127/8/62/2.15), [2栋](../index.html#survey/1232/340/310/6/66/2.3) and [3栋](../index.html#survey/1112/365/136/9/65/2.2). The mobile build previously applied walking heights to bare turf. Both profiles now show the landings, garden, planting beds and three numbered entrances. The [door thresholds](../banshan-entry.js) use the dimensions of each visible tread and allow rising ground to cover the downhill ends.

Compare the earlier [construction view][construction] with the [completed court][court] and [southern return][south]. The [local imagery record][local] gives 2 April 2025 for the later capture, with 0.5 m pixels and 8.47 m reported horizontal accuracy. The current World Imagery mosaic matched that release here. From the game origin a WGS84 projection of the upper basin gives about 113.33470° E, 22.96308° N. Use the school sports grounds west of the three towers to align the views. The nearby [Baidu panorama from 2017][old-road] predates construction.

The imagery distinguishes the pale perimeter from the terracotta inner branches. The exact door positions, tread heights and east-facing end of the garden are estimates. The compact tower uses one strip per stack of balconies or windows. The fins, roof frames and centre grille follow the same side of the building as the full model. No additional facade image is loaded.

[The browser check](../tests/estate-east.cjs) climbs to each door and returns to the same path. It also tests the separate [名家 kindergarten approach](mingjia-evidence.md). Combined walking distance is 705.69 m, including returns. [Geometry checks](../tests/banshan-entry.test.mjs) cover the footprints, landing heights, roof frames and reduced planting.

[construction]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227768/427199
[court]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227768/427199
[south]: https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227770/427198
[local]: https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2026_r12/MapServer/4/query?geometry=113.3337%2C22.9614%2C113.3352%2C22.9633&geometryType=esriGeometryEnvelope&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=SRC_DATE,SRC_RES,SRC_ACC&returnGeometry=false&f=json
[old-road]: https://map.baidu.com/@12617876.14,2610899.71,19z#panoid=09004800121705021659238129B&panotype=street

## East shelter on the walk around 1栋

[Walk south under the slats](../index.html#survey/1224/247/180/-2/65/1.8) or [look back up the slope](../index.html#survey/1221/273/8/2/65/1.9). Two rose-coloured bays now flank the earlier pale footpath. The ground drops about a metre from west to east. Each column starts at local paving level and meets the same overhead beam height.

The [September 2022 launch photograph](https://n.sinaimg.cn/sinakd20220922s/586/w1706h1280/20220922/f706-3df0d2625706ab2f6033dfd28a556741.jpg) published by [新快报 via Sina](https://cj.sina.com.cn/articles/view/1652484947/627eeb5302001etgm) shows round white columns under broad sand-coloured beams with narrow crosspieces at the entrance to 祈福·半山臻品. The [23 September 2022 site report](https://static.nfnews.com/content/202209/23/c6919308.html?enterColumnId=94) describes an escalator serving the raised garden. Its [hillside view](https://pic.nfapp.southcn.com/nfplus/ossfs/pic/xy/202209/23/471b3955-b466-4a7a-b535-23f307a217c8.png?x-oss-process=style/w640) helps identify the three towers, but the trees hide the lower entrance. The 2017 panorama predates this development.

Compare [the construction phase][construction] with [the finished court][court] and [its eastern edge](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227768/427200). The 2 April 2025 image shows a short rectangular bay with two light bands at the southeast end of the entrance complex. At zoom 19 the game centre for this bay, (1224, 260.5), falls near tile coordinates (427199.97, 227768.93). The model borrows the entrance's slats and column treatment. The exact function of this bay, eight post positions, surface colours, 12.6 × 7.9 m footprint and canopy height are estimates. The escalator, lower shopfronts and dark stepped fountain in the launch photo need a separate ground alignment. The existing garden steps remain walkable.

The [garden test](../tests/banshan-garden.test.mjs) checks both sides, the full 3.9 m centre path, posts and clearance. The [east walk](../tests/estate-east.cjs) passes through the shelter en route to the three tower lobbies. A further 93.74 m controller circuit from (1224, 248) crossed both side bays at z 258.05 and 262.95 and reached the bend at (1223, 274) before returning. Neither Chromium nor touch WebKit recorded a step above 0.025 m on this short circuit. The addition uses 700 triangles in existing materials and 744 bytes of gzipped source.
