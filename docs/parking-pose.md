# Parked cars on slopes

Each parked car keeps its map coordinates, heading, make and paint. Its render matrix now follows the ground under four tyres. The game computes this once during loading, before splitting the instance list into near, middle and distant models. All three levels use the same rigid transform. The pose calculation leaves collision records and the rider's surface query untouched.

The eight packed models have wheel vertices tagged with material 3. Their bounds give the front and rear axle positions and average track width. The built-in fallback uses its own 2.70 m wheelbase and 1.64 m track.

The existing street meshes include raised parking bays and breaks in the kerb. While the mesh arrays are still available, the loader groups the wheel samples in 6 m cells and projects the road, lane, paving and kerb triangles onto the samples. Each wheel takes the highest supporting surface within 0.5 m of terrain to exclude elevated structures that reuse the same material. A least-squares plane through those four samples gives the pitch, roll and centre height. The temporary grid is discarded after loading.

## Map check

Run `node --test tests/parking-pose.test.mjs`. The test loads the map, applies the game's junction corrections and clearance filters, builds the street and bay geometry and reconstructs both packed models for each make. It checks 7,546 cars and 30,184 tyre positions per level of detail. The baseline is the previous level orientation at the centre surface height.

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

`parking-grade.js` fits three short profiles along the existing mapped centrelines. It preserves the climb, adds a slight crown and blends back into the bank over the outer 9 m and the last 22 m at each end. It changes a local copy of the height grid shared by the bike, ground, road, trees and buildings. The source map and horizontal positions are unchanged. Road geometry and grid checks skip grading if the inputs no longer match. The biggest cut into the bank beside western 绿怡南路 is about 7.6 m at one grid point. These large changes on coarse hillsides can still leave steep slopes behind the bays.

Run `node --test tests/parking-grade.test.mjs` for the following measurements. Each metre along the indicated part of the road, the test measures the difference in height from edge to edge divided by the mapped width. The values are maxima within these sections, excluding the approaches and other streets.

| Street | Metres along road | Original peak crossfall | Adjusted peak crossfall | Adjusted peak climb or descent |
| --- | ---: | ---: | ---: | ---: |
| 绿怡南路 west, 474 | 244–373 | 42.5% | 1.6% | 8.1% |
| 倚湖街, 624 | 37–132 | 28.1% | 2.4% | 5.0% |
| 倚湖路, 19 | 164–270 | 17.5% | 2.6% | 11.4% |

Compact mode uses the full road subdivision on these three streets to keep terrain triangles below the surface at slope changes. Both modes use the same marked apron, supported at its perimeter and 15 mm below nominal street level at its centre. The 59 mapped candidate bays pass through the usual obstruction filters during play. A test car placed at every candidate bay measured 1.19 mm mean absolute tread separation and 13.6 mm maximum across 236 contacts in each mode. The separate fleet test on this build measured 2.1 mm mean separation on detailed cars and 3.5 mm on silhouettes across its 7,546-car sample. The fleet covers other roads and abrupt kerb steps too.

Inspect `#yihu` and the street views at local coordinates (563, 561) on 倚湖街 and (−921, 120) on 绿怡南路 to see the aprons and planted banks from the saddle.
