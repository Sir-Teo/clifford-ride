# Meeting a coach on the western loop

Follow road 20 past the [半山区 checkpoint](../index.html#survey/-1118/8/0/4/72/1.72) and around the bend towards [祈福名都](../index.html#survey/-822/-127/89/3/68/1.72). Distances here start at the eastern end of the south leg of road 20 and increase clockwise through the western bends. They are game centreline distances.

The [3 May 2017 Baidu view at the checkpoint](https://mapsv0.bdimg.com/?qt=pdata&pos=2_4&z=4&sid=09004800011705031107538189B&from=PC) shows parallel parking along a planted pavement beyond the yellow chevrons. The [December 2022 view near the shops](https://mapsv0.bdimg.com/?qt=pdata&pos=2_4&z=4&sid=09004800122212280849182596P&from=PC) shows trees, a separate paved edge and vehicles behind them. Compare the [checkpoint angles](west-checkpoint.md) and [Mingdu arcade](mingdu-evidence.md). These photographs support the distinction between the kerb and the paths. Neither establishes current parking positions or an exact coach trajectory.

Eight generated cars move from bends to straighter sections of the same kerb. Two more shift less than 9 cm. The [adjustments](../western-lane-bays.js) retain the checkpoint reader car and the perpendicular rows. Coaches use more of their own lane around the cleared bends and move away from the ends of the perpendicular bays. The lengths of the transitions are estimates. No pedestrian surface or gate geometry changes.

Run `node tests/western-lane-bays.cjs` and `WEBKIT=1 node tests/western-lane-bays.cjs` with a local source server in `RIDE_URL`. The [test](../tests/western-lane-bays.cjs) sends a car and coach past each other in both directions at 1,280, 1,298, 1,615 and 1,626 m. It measures the gap between their rotated bodies at 50 ms intervals. The smallest separation across these eight passes was 33.5 cm in full Chromium and compact WebKit at 5 m/s. With moving traffic paused, the test then samples a 6 m footpath beside each adjusted car, boards from the pavement, steers out, brakes on road 20 and exits. All ten passed on both profiles.

### Keeping the school exit clear

One parallel car now sits between the existing cars at Z 64.9 and 83.5, centred at (−1115.4, 73). The [2017 view from 晋景路](https://map.baidu.com/@12615335.26,2611253.44,19z#panoid=09004800011705031026521599B&panotype=street&heading=280&pitch=0&l=19&tn=B_NORMAL_MAP) establishes the approach to 毓秀小学. The parking position is inferred. When the same car was at Z 99, the first [downhill departure](../tests/yuxiu-aisle-drive.cjs) struck it while turning north. The tests use the same twelve starts, steering and contact checks as before.

### Halfway between the parallel cars

The [bend at the west checkpoint](../index.html#survey/-1123/54/120/-18/65/4.2) has a short straight before the curve. The generated space at (−1116, −9.4) left a coach only 4.7 cm from a parked car, and the opposite rear tyre reached 21 cm over the kerb in the through-line simulation. The car now sits between the spaces at Z 52.5 and 64.9. This is an estimated parking location. At Z 90 the downhill drive from 毓秀小学 hit the car, and at Z 40.1 the vehicle leaving the checkpoint reader hit it. At Z 58.7 the walking line passes on the far side of the lamp at (−1114, 58.4), 2.15 m from the centre of the car. Both browsers cleared all 346 district departures with this placement.

The [wheel test](../tests/coach-tyres.test.mjs) follows both axles in both directions at seven speeds near station 1275. A separate replay of 504 staggered passes at each of stations 1275 and 1280 with both browsers left 7.65 cm or more between moving vehicles and 8.88 cm or more to parked cars.

### Turns onto the western loop

The [junction replay](../tests/west-meet.cjs) follows ten pairs of movements until both vehicles clear the turn by 20 m. The scenarios include the reverse exit onto 20, both approaches to 1049 and straight traffic. The first dry compact pass had 88 contacts in 200 deliberately timed encounters. The [updated priority rule](../west-turn.js) holds crossing turns for opposing traffic and keeps room for coach tails beyond the vertex. The driving rule is inferred. Posted priority remains unverified. The test observes each pair for up to 60 seconds, like the four-car test. The slowest pair cleared in 40.9 seconds. All 800 dry and wet trials per profile passed with at least 17 cm between vehicles.

### Two vehicles on each of the three arms

Run `node tests/west-meet.cjs --queues` and repeat with `WEBKIT=1`. This exercises two vehicles on 1049 and two from each direction of road 20. The trailing vehicles take the complementary movements. There are eight lead combinations, three arrival schedules, five coach patterns, both update orders and dry and wet roads. Time steps vary between 30, 40 and 50 ms. The check measures all 15 body pairs and the nearby parked row until every vehicle is at least 20 m beyond the junction.

In the initial 120 dry forward-order mobile cases, 20 stalled and nine recorded contact, including one case in both groups. When a through car is behind a turning vehicle it cannot claim priority over the opposite turn. The controller now finds the nearest opposing turn before comparing through traffic. Drivers turning from road 20 also start measuring queue spacing along the bend 45 m before the junction, giving followers space to slow down behind a coach. The 45 m lookahead and 19 m starting separation are simulation choices.

Use the whole game tick for this replay. Calling the traffic function alone leaves crossing and signal state frozen. The replay uses staged arrivals and does not establish behaviour for arbitrarily long queues.

The full simulations passed in Chromium and compact WebKit. Each ran 800 pairs, 1,344 triples and 480 six-vehicle schedules. The smallest measured gap in the six-vehicle runs was 16.2 cm between moving vehicles and 11.8 cm to the parked row, rounded down to millimetres.
