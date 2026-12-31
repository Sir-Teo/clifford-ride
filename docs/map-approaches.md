# Riding the last stretch from a map stop

The local Chromium run reached all **20 Places targets, a second club entrance and six additional road approaches in both graphics modes**. The 54 rides used simulated keyboard controls and covered about 2.47 km per mode, 4.95 km in total. Start and finish views were also checked visually. A district can cover many buildings, so the check for a district uses one recognizable stretch of street, garden or entrance.

## From Places in 3D

Open **Places** and choose a stop from the first tab. Distances are cumulative bike travel in the game, rounded to 0.1 m. Compact and full gave the same distances to that precision. The road column is the [planner's projected road index](../routing.js), including when Places starts elsewhere.

| ID | Place | Road | Metres | What the rider can reach |
|---:|---|---:|---:|---|
| 0 | Clifford Avenue | 17 | 52.7 | Ride north along the avenue, keeping the palm median to the left. This pin marks the road itself. |
| 1 | [Clifford Hospital](hospital.md) | 613 | 135.4 | Head east from the curved entrance and turn right to the near rim of the four-lobed fountain. |
| 2 | [Clifford School](academy.md) | 192 | 53.8 | Steer between the two clipped hedges and through the central bay of the white gate. Follow the walk facing the circular lawn and Administration. |
| 3 | [Main gate](gate-approach.md) | 8 | 59.3 | Ride south through the gateway onto the palm-lined avenue. |
| 4 | [Clifford Lake](lake-walk.md) | 621 | 35.9 | Follow the bank to the **right**, then turn left between the white columns of the west lookout. Riding straight reaches the water. |
| 5 | [Lakeview homes](hujing-evidence.md) | 667 | 40.7 | Ride west on 湖景十二街 and turn right to a garden gate. |
| 6 | [Lakeside towers](yihu-road.md) | 19 | 63.0 | Follow the 倚湖路 bend along the residential row. Keep clear of the van on the right. The test ends on the street beside the parking bays. |
| 7 | [Hilltop towers](tianhu.md) | 241 | 148.7 | Turn at walking speed on the roadway beside the [north parking row](horizon-north.md), head northwest and turn south into the drive facing the glass doors. Check the Tianhu label at the north entrance. |
| 8 | [Mall and towers](wonderland-food.md) | 568 | 126.2 | Pass under the footbridge, go west to the gap in the stone bollards and turn right toward the 72街 doors. |
| 9 | [Zone A villas](aqu-evidence.md) | 703 | 51.6 | Follow 福祥九街 west and turn right to a gated front garden. |
| 10 | [Clifford Estates School](estates-school.md) | 20 | 120.0 | Turn south off 晋福路. Pass the circular garden on its west side to reach the General Building forecourt. |
| 11 | [Metro, Line 22](shiguanglu.md) | 449 | 24.2 | Turn left from the access lane and stop before the stairs at B. |
| 12 | [Clifford Wonderland](water-club.md) | 614 | 71.7 | Continue south under the bridge, turn left into the clock entrance at 35 and stop before the glass doors marked Clifford Group Sales Center. This tests the club exterior only. |
| 13 | [Tiled-roof homes](qingyi-lanes.md) | 68 | 67.7 | Steer clockwise around the planted 青怡居 circle, keeping the homes to the left. |
| 14 | [Kangyi homes](kangyi-evidence.md) | 85 | 60.3 | Follow 青怡路 north past parking on the left to the residential bend in 康怡居. |
| 15 | [Zone E villas](equ-evidence.md) | 679 | 47.9 | Head east on 翠湖二十二路. Stop by a front gate on the right, clear of the SUV. |
| 16 | [Clifford Hotel](clifford-hotel.md) | 439 | 70.9 | Go south, loop right around the corner and approach the green glazed south doorway. |
| 17 | [Mingdu towers](mingdu-evidence.md) | 649 | 34.6 | Follow the brick drive north through the open gate towards the garden. |
| 18 | [Hillside towers](breeze-evidence.md) | 20 | 80.4 | Clear the car on the shoulder. Keep right for southbound traffic coming out of the bend, then cross behind it to the oval 倚云居 sign. |
| 19 | [Qianse Garden](park-walk.md) | 626 | 222.7 | Pass between the rabbit and tortoise, keep left at the hollow trunk and follow the garden path south to the brick walk. |

The second [club approach](water-club.md#southern-lobby) continues past the clock. Stay in the lane until the final parked car, turn left and follow the curved paving to the glazed entrance. The bike travels 155.1 m.

## Where the map and Places differ

The [map planner](route-planner.md) uses a road centreline. The 3D rider starts alongside it, with room for parked cars. For six destinations, Places instead selects a specific 3D viewpoint for riding. The second check uses the original place coordinates with the game's road landing function, then rides from there. The two starts can lead to different sides of the same site.

| ID | 3D start | Extra ride from projected road |
|---:|---|---|
| 3 | #maingate | 38.6 m north through the opposite carriageway towards the junction. |
| 4 | #lakewalk | 254.1 m south on 环湖西路, then left across the fan of paving to the same west lookout. |
| 11 | #metrob | 114.1 m south then east and around to the steps at **C**. The approach crosses open terrain. |
| 12 | #club | 14.1 m from farther down the lane to the same clock entrance. |
| 17 | #mingduentry | 296.5 m south on 福怡路, right along the northern side of 晋福路 to leave room for buses, then right through the gate. The original landing is near the school. |
| 19 | #parkride | 33.9 m from the side lane. Cross the grass westward, curve around the north end of the stepped seating and turn south through the opening to the [round stone plaza](qianse.md). |

## Reproducing the check

With the game server running at port 8792 and Playwright available, run the following from the repository root. Set `RIDE_QUALITY=compact` or `RIDE_QUALITY=full` to select a single profile. Set `CHROMIUM_PATH` if using a separate Chromium installation. For a test without captures, omit `RIDE_PROOF` and skip the gallery command.

```sh
RIDE_URL=http://127.0.0.1:8792/ RIDE_PROOF=dist/map-approaches node tests/map-approaches.cjs
node tools/approach-gallery.mjs
node tests/approach-gallery.cjs
```

Open `dist/map-approaches/index.html` with both profiles captured. The maps show the bicycle positions sampled every three simulation steps, with north at the top. Select an approach or use the left and right arrows. Links use the adjacent [offline game and views](street-review.md#offline-comparison-gallery). Where no matching ride bookmark exists, use the Places menu in the game.

[The test](../tests/map-approaches.cjs) selects each Places button, then checks the six road variants separately. It runs the game at fixed 50 ms steps with a seeded scene and reduced motion. It sends W, A, S and D key events to pedal, steer and brake. It checks the road projection, steering targets, travel distance, final position within 45 cm, final speed below 0.28 m/s and rendering. A difference over 2 mm between a tick's displacement and free bicycle motion fails the check. The test never moves the bike directly between targets.

These are simulated approaches in the 3D game. The test does not play the 380 map routes, check every door, enter buildings, establish public access or verify a real-world bicycle route. It checks one vehicle sequence. Decorative features and pedestrians can lack collision surfaces. At the 天湖居 doors the nearest point of interest was a kindergarten. The test now checks the entrance label directly. Both profiles now include the southern club lobby and apron. Compact retains the simpler roof and upper windows.

## Transporting the street map

The Pages [packer](../tools/pages/map-pack.mjs) and [reader](../tools/pages/map-unpack.js) use format 4 to store successive changes in each coordinate. The leading digit on a road, walking path or plan selects decimetres, centimetres or millimetres. When none preserves every coordinate exactly the entire line stays in its original form. The build also records the grid index and the single-precision bit pattern for each terrain correction. If a correction needs more precision, the original array is retained.

Before writing the bundle the packer compares the decoded JSON to the original snapshot, including road order and all floating-point coordinates. Run `node --test tests/map-snapshot.test.mjs` for the round trip, backward compatibility with the three previous formats, and routing checks.
