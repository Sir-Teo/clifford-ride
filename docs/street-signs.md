# Guangzhou street names at junctions

The [street signs](../street-signs.js) use Guangzhou’s blue ground and white lettering on both east–west and north–south streets. [Nansha District Civil Affairs](https://www.gzns.gov.cn/zfxxgkml/gzsnsqmzj/zwdt/content/post_11027135.html) explains the citywide sign guidance. Its [photographs](https://www.gzns.gov.cn/img/1/1697/1697577/11027135.png) show Chinese names, a second line in uppercase pinyin and a compass point in Chinese and Latin letters at either end. These are examples from another Guangzhou district. The placement, dimensions, colour values and post profiles in Panyu are illustrative.

With local district names enabled, 426 of 446 street-name sites use the standard blue plate. It runs parallel to the local street segment. The two faces swap compass ends so that west stays west when the rider crosses the street. Curved streets use the closest cardinal axis at the post. These posts share one instanced metal profile. Only nearby plates are built.

The [shop beside 湖景二十六街](hujing-shop.md) has a small turquoise 26 plate at its northwestern corner. The adjacent red disc faces the roundabout. The English line on the plate is inferred from the estate’s bilingual signs.

Both faces now read the same 336 × 104 pixels. The back swaps two 30 × 72 patches around the compass labels. The street name, pinyin, rim, dividers and each letter remain upright. For every ten distinct blue plates, the renderer allocates 1,397,760 fewer bytes of canvas space with the same lettering resolution. The test covers every pixel of each face and checks that the labels change sides exactly once.

On standard plates the exported name is primary. The second line uses hand-entered Mandarin readings and separates street types such as LU, JIE and DADAO. Numbered rows use digits following [the national geographical name spelling rules, item 7](https://www.moe.gov.cn/ewebeditor/uploadfile/2015/01/12/20150112161950748.pdf). The readings are game transcriptions. Of these sites, 416 have a known reading. For the remaining 30, including a route code with a parenthesised name, the game keeps the map text alone.

## The C区 corners

Every C street has a green plate on a bent green post at the south corner of both ends. They replace the standard blue plates there, except for the documented 2021 plate at the east end of 十六街. See [C区 corners](cqu-corners.md).

## The villa junctions at 福华路 and 福临路

The imported roads continue through several neighbourhoods. The standard plates at the two ends missed the middle stretch. Ten additional 福临 plates stand east of 福华路 and eight 福祥 plates east of 福临路. Their names follow the [local street sections](bqu-evidence.md#street-names-across-the-villa-districts). Their positions and blue plate designs are inferred. Setbacks and the choice of verge leave room for the modeled gates, planting and parked cars.

The photographed [B区 11th Street pair](bqu-evidence.md) and [A区 8th and 10th Street corners](aqu-evidence.md) retain their own signs. The generic eastern 10th Street plate moved to the western junction to avoid a duplicate beside the no-entry disc. The language setting only translates the HUD. The physical plates retain their Chinese names and pinyin.

The new junction signs load within 76 m at each refresh. Other standard signs keep their 130 m range. Both modes share the same eight-sided metal post, with 176 triangles per instance. The blades cast shadows within 48 m. Compact mode releases unused textures immediately on refresh. Full mode keeps previously visited plates within 180 m for short return trips.

## 绿怡一街 and 绿怡南路

The [roundabout views](luyi-first-stop.md) support dark hanging plates on the western approaches to both streets. The street number and South Road lettering use the map names. The eastern entrance to First Street carries an arrow and a 20 sign. The opposite end has the red no-entry disc.

At the [eastern end of First](luyi-first-east.md), the two larger green names for 绿怡东路 and 绿怡南路 hang separately on the same lawn. The frame and dimensions reuse the numbered residential signs.

## 绿怡二街 and 绿怡三街

[Second and Third Street](luyi-east-parking.md#entrances) alternate directions. A green 2 appears on both approaches. The western no-entry disc on Third has one board behind it. Its shaded number follows the mapped street name.

## 绿怡五街 and 绿怡六街

The [parallel parking and entrance notes](luyi-east-parking.md) show how the two controls reverse sides. A no-entry disc stands on the east end of Fifth and the west end of Sixth. Each of these approaches has one green hanging street number. The opposing entrances have straight arrows over 20 limits.

## 绿怡七街 and 绿怡八街

The [two approaches](luyi-stops.md#seventh-and-eighth-street-signs) have the same green plates beside the no-entry discs. The number 7 hangs on the east end. A west-facing sign stands behind the Eighth Street disc. Its number is inferred from the map.

## 绿怡九街 and 绿怡十一街

From 绿怡东路 the May 2017 Baidu views show a dark green plate with a white number on the left and a no-entry disc on the right. Looking east from 祈福大道, the blue straight-ahead arrow stands above a red-ringed 20.

| Street | Green number on south verge | Red disc on north verge | West post |
| --- | --- | --- | --- |
| 绿怡九街 | [9](https://mapsv0.bdimg.com/?qt=pdata&pos=3_6&z=5&sid=09004800011705030938197689B&from=PC) | [Red with white bar](https://mapsv0.bdimg.com/?qt=pdata&pos=1_4&z=4&sid=09004800011705030938197689B&from=PC) | [Arrow](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030956437539B&from=PC) and [20](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030956437539B&from=PC) |
| 绿怡十一街 | [11](https://mapsv0.bdimg.com/?qt=pdata&pos=3_6&z=5&sid=09004800011705030938313789B&from=PC) | [Faded red with triangular backing](https://mapsv0.bdimg.com/?qt=pdata&pos=1_4&z=4&sid=09004800011705030938313789B&from=PC) | [Arrow and 20](https://mapsv0.bdimg.com/?qt=pdata&pos=1_7&z=4&sid=09004800011705030945269159B&from=PC) |

The [hanging plates](../sixteen-sign.js) use the same bilingual layout and iron curls as the clearer Sixteenth Street view. The shared dimensions, exact orientation and lettering of the lower line are estimates. The three signs on each street replace the two generic blue markers only when the street geometry matches. No raised strip is clearly visible across either lane in these approaches. Historical signs alone do not establish present traffic rules.

## 绿怡十街

The [Tenth Street views](luyi-tenth-stop.md) show green 10 plates at both ends. The eastern plate faces into the side street behind the arrow and 20. The other hangs beside the no-entry disc at 祈福大道.

## 绿怡十二街 and 绿怡十三街

[The four approaches](cuiyi-walk.md#traffic-signs) have paired metal posts with red no-entry discs or a blue arrow above a red-ringed 20. They replace four generic blue plates only on the fitted alignments. The [sign models](../cuiyi-signs.js) share their painted faces with the 福祥 and A区 traffic signs.

## 绿怡十五街 at 祈福大道

The [view into the street](https://map.baidu.com/@12616388.94,2611824.08,19z#panoid=09004800011705030945569089B&panotype=street&heading=98&pitch=-8&l=19&tn=B_NORMAL_MAP) and [closer frame](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030945557379B&from=PC) from 3 May 2017 show a red disc with a single white bar facing 祈福大道. A slim post stands between the parked cars and the blue bin on the south verge. The [model](../fifteen-signs.js) replaces the inferred blue plate here. It shares the metal disc geometry used at 福祥十街, with a plain reverse and two mounting straps.

The position (−120, −427.9), diameter of 78 cm and centre height of 2.38 m are estimates. The photograph establishes the historical sign face. It cannot settle current bicycle access or traffic direction. Route connections stay as mapped. The east end of [十五街](cuiyi-fifteen.md) keeps the standard game marker because the lettering there could not be confirmed.

## 绿怡十六街 at 绿怡东路

The [eastbound approach](https://mapsv0.bdimg.com/?qt=pdata&pos=3_14&z=5&sid=09004800011705030941337959B&from=PC) shows a dark green plate and a triangular 让 sign. The [next panorama](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030941357069B&from=PC) resolves the white frame and divider, **绿怡** over **MEADOWS**, **16** over **STREET 街**, and three iron curls above the bracket. The [lower view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030941357069B&from=PC) shows two separate posts set in the grass by the kerb. All three views come from Baidu on 3 May 2017.

The [model](../sixteen-sign.js) uses the photographed English name on the east approach. The west end keeps its standard plate. The estimated 87 × 58 cm panel, mounting heights, turn angles and placement near (92.08, −490.34) are fitted to the verge. The reverse is modelled as plain metal because the views only establish the front. Both profiles use the same geometry and the standard blue post is suppressed here only when the revised street geometry matches.

Run `node --test tests/street-signs.test.mjs` to check road alignment, both texture faces, readings and clearance of the posts.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
