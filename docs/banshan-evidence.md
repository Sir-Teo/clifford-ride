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

Compare [the construction phase][construction] with [the finished court][court] and [its eastern edge](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227768/427200). The 2 April 2025 image shows a short rectangular bay with two light bands at the southeast end of the entrance complex. At zoom 19 the game centre for this bay, (1224, 260.5), falls near tile coordinates (427199.97, 227768.93). The model borrows the entrance's slats and column treatment. The exact function of this bay, eight post positions, surface colours, 12.6 × 7.9 m footprint and canopy height are estimates. The [north approach](#north-approach-and-stepped-fountain) adds a separate route up to the existing garden steps.

The [garden test](../tests/banshan-garden.test.mjs) checks both sides, the full 3.9 m centre path, posts and clearance. The [east walk](../tests/estate-east.cjs) passes through the shelter en route to the three tower lobbies. A further 93.74 m controller circuit from (1224, 248) crossed both side bays at z 258.05 and 262.95 and reached the bend at (1223, 274) before returning. Neither Chromium nor touch WebKit recorded a step above 0.025 m on this short circuit. The addition uses 700 triangles in existing materials and 744 bytes of gzipped source.

## North approach and stepped fountain

[From 福宁路](../index.html#survey/1195/220.8/132/2/62/2.35), walk around the shallow basin and climb [the stone steps beside two dark escalators](../index.html#survey/1203.5/226.5/118/4/62/1.95). Turn right at the top for the swans. From the upper landing it is possible to continue to all three tower doors or return to the forecourt by the western walk.

The [September 2022 photograph](https://n.sinaimg.cn/sinakd20220922s/586/w1706h1280/20220922/f706-3df0d2625706ab2f6033dfd28a556741.jpg) resolves the two dark channels, the pale flight to their right, low black basins with a narrower intermediate fall, two rows of jets and the gold Chinese and English name on the left. [南方+ reported visiting the site on 23 September 2022](https://static.nfnews.com/content/202209/23/c6919308.html?enterColumnId=94) and described escalator access. The temporary tables and advertising in the photograph have no verified current equivalent.

The earlier [construction view][construction] has two parallel light strips near the centre of the entrance structure. Compare the [northern apron](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227768/427198) and [completed overhead frame][court] on 2 April 2025. The broad pale apron lies south of the last low residential row and east of the 福宁路 turning head. A dark narrow feature lies across this apron. The later canopy conceals the steps. These cues support the relative layout, but cannot establish an exact position for the basin or moving equipment. The model fits the flight into the 8 m gap between the existing decks, facing the apron. The two paths around the basin, the fascia’s width, the nine jets and all dimensions are estimated.

The paving follows the existing terrain up to a short level sill at 31.705 m. The seven treads rise 1.105 m to the existing 32.81 m landing. This compressed flight preserves the earlier path and the fall towards the other towers. The reported 11 m refers to the development's raised platform. Neither the escalators nor the jets animate. All three channels are walkable. The three stepped water surfaces have separate solid boundaries.

The [forecourt checks](../tests/banshan-forecourt.test.mjs) verify the rise, clear opening through the old railing, fountain boundaries and cost. The [east controller test](../tests/estate-east.cjs) now includes 138.2 m around the fountain and up and down the three channels, in addition to the earlier 705.69 m. Run it against the local game with Chromium and with `WEBKIT=1` for touch WebKit. The [new geometry](../banshan-forecourt.js) uses existing surfaces and one short sign. The two runtime scripts add about 2.6 KiB gzipped.

## East return to 祈福天湖一街

[From the bend on 241](../index.html#survey/1244.2/223/252/-6/66/1.98), follow the two darker lines to the entrance sign. Turn left to reach the old stairs or walk south through the 1栋 shelter. [The overhead view](../index.html#survey/1228/237/0/-89/70/40) shows where the new paving meets the existing garden walk.

Compare the [entrance][court] and [adjacent eastern tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227768/427200) from [2 April 2025][local]. The light surface continues south beside the entrance, west of a line of parked cars. A narrower diagonal strip with parallel marks leads northeast toward the bend. Its precise alignment and the treatment of the marks as darker paving are estimates. The model fits the strip to the game road, retaining the planted verge south of the junction and the existing kerb. The reported 8.47 m imagery accuracy, [pre-construction street view][old-road] and 2022 entrance photograph cannot resolve the exact street connection, any barrier or present access rules. The walking route in the game does not establish public access or a vehicle entrance.

The [return](../banshan-return.js) uses 350 triangles in the existing paving batch and about 1.1 KiB of gzipped module code. [Surface checks](../tests/banshan-forecourt.test.mjs) compare the triangles against the walking height, road edge and planting clearance. The [controller test](../tests/estate-east.cjs) adds 127.71 m from 241 to the sign and shelter and back. The full 971.60 m circuit passed in Chromium and touch WebKit with no measurable drift or WebGL errors.

## Balcony above the north sign

In the [2022 entrance photograph](https://n.sinaimg.cn/sinakd20220922s/586/w1706h1280/20220922/f706-3df0d2625706ab2f6033dfd28a556741.jpg), look immediately above the gold lettering, left of the escalators. A narrow projecting ledge carries a thin rail in front of round white columns. A broad sand-coloured beam picks up the canopy line above the stairs. The model adds this layer above the sign, with three columns, six short ribs and a compressed depth estimated from the existing bay. This detail leaves the east walk clear. The photograph does not establish public access to the balcony.

The [forecourt test](../tests/banshan-forecourt.test.mjs) counts 2,600 triangles including the new balcony against 2,608 previously. Each tread strip now uses a single top face and the fountain sprays use six sectors each. The module grew by 270 bytes gzipped. The 971.60 m controller circuit passed in desktop Chromium and touch WebKit with no WebGL errors.

## Palm pots on the ledge

[Face the sign from the forecourt](../index.html#survey/1211/220/148/8/67/2.3). The [September 2022 photograph](https://n.sinaimg.cn/sinakd20220922s/586/w1706h1280/20220922/f706-3df0d2625706ab2f6033dfd28a556741.jpg) shows leafy crowns crossing the upper rail between the white columns and small reddish pots at their feet. Four palms now sit on the existing ledge in both profiles. Species, count, frond shape and dimensions are estimates. The photo does not establish whether the planting remains in place today.

The nine fountain jets now use flat ripples and single tip triangles in place of the capped cylinders and collapsed quads. This saves 252 source triangles. The pots, stems and two-sided leaves add 224, bringing the forecourt to 2,572 in the [geometry test](../tests/banshan-forecourt.test.mjs). The sign-facing camera can still draw the extra leaves while the fountain is behind it.

## Visitors below the sign

[Look towards the blue panels](../index.html#survey/1217.5/224/180/-7/66/1.82) during the day. The September 2022 entrance photograph above shows visitors gathered here. The [two figures](../banshan-people.js) interpret that moment with a conversation beside the escalator. Their placement, spacing and gestures are estimates. Both stand on the sloped paving and leave the flight and east return clear. They share the existing crowd models. The compact version uses pale and rose tops inspired by the photograph, while desktop uses the available textured outfits.

## The launch mural beside the escalators

[Look past the visitors](../index.html#survey/1217.5/224/180/7/66/1.82). The [September 2022 photograph](https://n.sinaimg.cn/sinakd20220922s/586/w1706h1280/20220922/f706-3df0d2625706ab2f6033dfd28a556741.jpg) shows a blue panorama of towers and a wooded ridge behind the visitors, broken by dark vertical joints. The left text is partly hidden by parasols. Only 天湖 and 推窗见林 are retained. The painted skyline and panel dimensions are estimates. Neither the [2025 court tile][court] nor its [eastern neighbour](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227768/427200) resolves the wall, and the local Baidu panorama predates the development. The scene therefore depicts the launch period.

The mural shares one generated sign with the lettering above. It uses 359 × 224 pixels at close range, with five painted seams replacing 60 triangles. No photograph is downloaded by the game.

## Map approaches to the towers

The [garden walks](../banshan-garden.js) link 福宁路 and 祈福天湖一街 to the aprons at [3栋](../index.html#explore/1116.1/369.3/8), [1栋](../index.html#explore/1183.31/280.21/8) and [2栋](../index.html#explore/1228.3/337.15/8). Thirteen unnamed lines follow 779 m of modelled paving. They reuse the overhead interpretation above, including its estimated connections under tree cover. The east entrance follows the diagonal inlay and turns west of the shade court posts. The northern passage crosses the existing steps south of the swan basin. The 1栋 approach uses the width of its narrower final stretch. The lines serve the map walker only and leave car routing unchanged.

[Tests](../tests/banshan-walks.test.mjs) check the two street connections and sample the routes every 20 cm against the ground, walls and posts. Desktop Chromium and touch WebKit each checked 181 map landings and walked all 13 lines and the three door approaches. Both runs covered 863.8 m including the returns to the start of each line.
