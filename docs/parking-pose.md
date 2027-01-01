# Parked cars on slopes

Each parked car follows the placement selected for its bay. Its render matrix follows the ground under four tyres. The pose calculation preserves the selected position, heading, make and paint. The game computes this once during loading, before splitting the instance list into near, middle and distant models. All three levels use the same rigid transform. The pose calculation leaves collision records and the rider's surface query untouched.

The eight packed models have wheel vertices tagged with material 3. Their bounds give the front and rear axle positions and average track width. The built-in fallback uses its own 2.70 m wheelbase and 1.64 m track.

The existing street meshes include raised parking bays and breaks in the kerb. While the mesh arrays are still available, the loader groups the wheel samples in 6 m cells and projects the road, lane, paving and kerb triangles onto the samples. Each wheel takes the highest supporting surface within 0.5 m of terrain to exclude elevated structures that reuse the same material. A least-squares plane through those four samples gives the pitch, roll and centre height. The temporary grid is discarded after loading.

## Map check

Run `node --test tests/parking-pose.test.mjs`. The test loads the map, applies the game's junction corrections and clearance filters, builds the street and bay geometry and reconstructs both packed models for each make. The current run checks 7,504 cars on the fitted streets and 7,515 on the original layout. The original run used 7,522 cars and 30,088 tyre positions per level of detail. The baseline is the previous level orientation at the centre surface height.

The original run below gives absolute vertical separation between each tyre tread centre and the surface beneath it. The test measures the bottoms of the indexed tyres after transformation, independently of the average track width used to fit the car.

| Model | Mean before | Mean after | 95th percentile before | 95th percentile after | Over 5 cm before | Over 5 cm after |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Near | 76.8 mm | 2.0 mm | 221.2 mm | 4.3 mm | 16,123 | 188 |
| Middle | 76.8 mm | 2.0 mm | 221.2 mm | 4.3 mm | 16,123 | 188 |
| Distant | 78.9 mm | 3.4 mm | 230.6 mm | 8.4 mm | 16,498 | 492 |

The distant silhouette has a fixed wheelbase. Extending its flat wheel faces to the local ground plane removes the previous 20 mm gap. Preserving the same matrix avoids a change in pose when the model switches. A rigid body cannot exactly meet four uneven heights at a step or abrupt change of grade. The largest gap in that run was 19.4 cm on detailed cars and 26.1 cm on silhouettes. These figures cover generated terrain and streets, excluding painted markings and decorative landmark geometry.

## Check the rendered wheels

With the [local server and Chromium setup](city-methods.md#running-the-checks), run `node tests/parking-view.cjs /tmp/parking.png`. The test isolates two steep bays together with the overlapping road geometry. It casts rays through the lower tyre vertices and checks all four wheels against the surface triangles. At the hatchback on a 16.8% grade and the off-roader on a 19.6% cross slope, maximum tyre error fell from 347 mm and 339 mm respectively to under 1 mm in each case. These grades come from the game terrain. The two examples illustrate unusually steep parking locations.

## Grading the hillside bays

In the game, roads and parked cars were following a 12 m elevation grid straight across steep banks. A car could touch all four wheels to its bay while leaning sharply into the street. A [residential approach photographed in 倚湖湾](https://imgwcs2.soufunimg.com/viewimage/house/2019_04/21/9f32594d-8eef-4bee-bcb8-dc180e43ef99/1400x1050.jpg?t=1) shows the relationship between a car, paved apron and low kerb. It gives a visual reference for the district. The following heights, dimensions and grades are game estimates. The photo does not locate or measure these individual bays.

`parking-grade.js` fits three short profiles along the existing mapped centrelines. It preserves the climb, adds a slight crown and blends back into the bank over the outer 9 m and the last 22 m at each end. It changes a local copy of the height grid shared by the bike, ground, road, trees and buildings. The source map and street centrelines are unchanged. A separate placement pass moves a subset of the generated bays into the verge as described below. Road geometry and grid checks skip grading if the inputs no longer match. The biggest cut into the bank beside western 绿怡南路 is about 7.6 m at one grid point. These large changes on coarse hillsides can still leave steep slopes behind the bays.

The first parking pass gave the following measurements. The later shore grading below supersedes the 倚湖街 result. Run `node --test tests/parking-grade.test.mjs` to check all three parking rows. Each metre along the indicated part of the road, the test measures the difference in height from edge to edge divided by the mapped width. The values are maxima within these sections, excluding the approaches and other streets.

| Street | Metres along road | Original peak crossfall | Adjusted peak crossfall | Adjusted peak climb or descent |
| --- | ---: | ---: | ---: | ---: |
| 绿怡南路 west, 474 | 244–373 | 42.5% | 1.6% | 8.1% |
| 倚湖街, 624 | 37–132 | 28.1% | 2.4% | 5.0% |
| 倚湖路, 19 | 164–270 | 17.5% | 2.6% | 11.4% |

Compact mode uses the full road subdivision on these three streets to keep terrain triangles below the surface at slope changes. Both modes use the same marked apron, supported at its perimeter and 15 mm below nominal street level at its centre. The 59 mapped candidate bays pass through the usual obstruction filters during play. Before the setback changes below, a test car placed at every candidate bay measured 1.19 mm mean absolute tread separation and 13.6 mm maximum across 236 contacts in each mode. The separate fleet test at that stage measured 2.1 mm mean separation on detailed cars and 3.5 mm on silhouettes across its 7,546-car sample. The fleet covers other roads and abrupt kerb steps too.

Inspect `#yihu` and the street views at local coordinates (563, 561) on 倚湖街 and (−921, 120) on 绿怡南路 to see the aprons and planted banks from the saddle.

## Angled parking beside 毓贤学校 and 倚湖湾

The car seen broadside at the start of `#yuxian` belongs to the generated row on 福华二十街. The moving-traffic graph uses classes 2–6 and does not include this class 7 street. The original bay put the car centre just 20 cm outside the kerb. The rear corner reached almost to the street centre and the road climbed sideways at 15%.

[One D区 lane photograph](https://fang-community.leyoujia.com/pic/hsl/2018-11/14/79ba3e4c-ada8-419a-9fe4-8f06d3194218.jpg) shows cars parked at an angle to the apartments along one side. [The opposite approach](https://fang-community.leyoujia.com/pic/hsl/2018-11/14/98c8c407-970e-4ae5-8ca4-84f6440a0830.jpg) shows a white SUV partly projecting into the street. These [district references](dqu-evidence.md) support the arrangement. They do not identify individual spaces or provide a survey of Twentieth Street.

`parking-setback.js` uses the north pavement height on 福华二十街 so the apartment steps keep their existing landings. On 福华十七街 it uses the centreline height. Both surfaces ease back into the bank at the ends of the corrected section. The two adjustments affect 63 terrain samples, with a maximum change of about 1.93 m. At the Yuxian starting view the crossfall now measures about 1.1%. The bike, paving, car wheels, planting and mapped roof elevations share the corrected terrain.

Where the open verge has space, the loader slides each generated car and its marking 1.7–2.5 m along the original bay axis. It retains the dropped kerb at the original mouth. Buildings get a 3 m frontage allowance for steps, gates and projecting walls. Existing trunks, lamps, bushes, other cars and the change of terrain height also limit placement. The car and collision record at (958.3, 134.7) now sit at (959.3, 136.5). The separate, tree-obstructed slot immediately west stays empty.

| Street | Recessed bays |
| --- | ---: |
| 福华二十街 | 12 |
| 福华十七街 | 3 |
| 倚湖路 | 7 |
| 倚湖街 | 8 |

The setback affects the four rows above. Tighter frontages can still have cars projecting into the street. Individually modelled parking courts use their own layouts. Run `node --test tests/parking-setback.test.mjs` to check the street, path and building clearances and the original kerb cuts. All 120 fallback-car tread centres on these 30 spaces were within 1 mm of the supporting triangles in each graphics mode. This measurement excludes decorative geometry and does not predict the result for every scanned vehicle.

## Western through road and the Yueming gate

The three western starting views showed the road falling sharply sideways under parallel parked cars. The original 12 m grid runs across the hillside, including the mapped through road. Sampling the sloping street from edge to edge every metre along road 20 between 202 and 604 m gave a peak sideways grade of 41.4%. The same check after grading and easing the uphill pavement edge gives 2.1%, with up to 11.8% longitudinal grade remaining in this section.

| Starting view | Road and distance | Previous crossfall | Current crossfall |
| --- | --- | ---: | ---: |
| 迎风阁 · `#breeze` | 20 at 542 m | 22.7% | 0.04% |
| 晓峰园 · `#xiaofeng` | 20 at 280 m | 37.5% | 0.11% |
| 月明轩 · `#yueming` | Private drive 1107 at 4 m | 15.6% | 1.19% |

These are measurements of the game terrain. The [Yueming site study](yueming-evidence.md) establishes the relationship between the public road, the arcing rows of apartments and their private drives. The road elevations remain estimates. `western-grade.js` follows the original longitudinal profile with a lower crest beside the apartment staircases, a shallow crown and transitions into the hillside. It adjusts the two short gate connections and the first private bend separately. The 147 revised grid points exclude all vertices altered by earlier terrace work. The largest cut into the uphill bank is 11.6 m at a single grid point, and the largest fill is 2.7 m. Some of the banks beyond the pavement are still steep.

Run `node --test tests/western-grade.test.mjs tests/yue-site.test.mjs` to check the grades, preservation of earlier terrace elevations, entrance stairs and both road meshes. The surface tests sample the travelled width at 25 cm intervals along the roads and 20 cm across them. Compact mode retains the narrower road triangles on the through road and at the island to prevent the terrain from breaking through on bends.


## 学院路 and the eastern lake shore

Ride south from [Clifford School](https://teozeng.dev/clifford-ride/#academy) past the covered sports field. The grid previously modelled the hillside straight across 学院路. The [new section](../xueyuan-south.js) follows the verge between the public road and the narrow residential lane. It stops short of the [school deck and the photographed 18th Street entrance](garden-lane.md#height-of-the-road-and-the-playing-field).

Farther south, follow 环湖北路 east around the lake. Near (565, 621), turf previously covered most of the carriageway in compact mode. The road and the parallel parking row on 倚湖街 now share one sloping bench. Both meet the [existing island access](https://www.openstreetmap.org/way/1469208930) on the east bank. The route graph and access classification stay unchanged. The steeper uphill branch reaches the [upper court](east-court.md) above the [kindergarten](lakeside-kindergarten.md). Nine generated angled spaces would overhang the drop to the school. The game omits those bays, their cars and the kerb openings in both graphics modes.

The table gives peak crossfall in the game, sampled every 25 cm along each section. Distance runs from the first vertex of each stored street.

| Road and section | Before | After |
| --- | ---: | ---: |
| 学院路, 192 from 248 to 600 m | 15.52% | 3.43% |
| 环湖北路, 620 from 0 to 355 m | 39.06% | 9.46% |
| 倚湖街, 624 from 0 to 311 m | 22.57% | 3.14% |
| Island access, 717 from 0 to 64 m | 13.95% | 6.03% |

The street elevations are estimates. Compared with the previous game terrain, the largest change at the school is a 3.15 m cut. The eastern shore has up to 5.03 m of cut and 4.00 m of fill at individual grid points. The water, island and both occupied school terraces retain their earlier heights. The short island approach still climbs at up to 22.7% and the uphill branch at up to 19.1%. A [further pass on the turning head](east-court.md) spread the final rise over six more grid cells and reinstated four parallel cars on the wide uphill shoulder. The terrain between the two school sites drops sharply.

Run `node --test tests/xueyuan-south.test.mjs tests/parking-grade.test.mjs tests/garden-row-frontage.test.mjs` to check the ground limits, road surfaces, parking, tyre support and villa steps. Inspect the shore facing north from (565, 621) and the upper court facing east from (757, 640).

## Walking on the bays

[parking-floor.js](../parking-floor.js) keeps the corners of every bay drawn by `paveBay`. Shoes now rest on the same slab as the tyres. They used to sink 7 cm into the level bays and 11.5 cm into the graded ones. The palm median of 祈福大道 also carries people at its drawn height of 7.5 cm. Run `node --test tests/drawn-walks.test.mjs`.
