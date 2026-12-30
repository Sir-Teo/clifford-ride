# 海晴居 · From the fountain to the two drives

The steering sweep flagged 32 departures along roads 455, 457 and 458. Two east-side cars actually struck fixed objects before reaching the road. The remaining cases needed closer turns, a different starting orientation or a manoeuvre that followed the curve of the road.

## East drive

At the [last dark saloon](../index.html#survey/-624.9/304.2/115/-12/68/2.2) a pair of movable posts stood only 1.98 m apart, with one directly behind the car. Compare the [3 May 2017 view across the last two cars](https://mapsv0.bdimg.com/?qt=pdata&pos=4_2&z=5&sid=09004800011705031001258179B&from=PC), [striped post by the corner](https://mapsv0.bdimg.com/?qt=pdata&pos=4_3&z=5&sid=09004800011705031001258179B&from=PC) and [oblique view across the approach](https://mapsv0.bdimg.com/?qt=pdata&pos=4_13&z=5&sid=09004800011705031001233389B&from=PC). The three weighted posts now align with the sides of the stall, with a 2.87 m gap between centres. The lowered kerb fits the apron and leaves the existing painted crossing and [paired footway](haiqing-lane.md) open.

At [Z 201.4](../index.html#survey/-623/201.4/90/-11/68/2.2) a lamp stood on the centre line of the middle car, 3.4 m from its centre. The [view into the parked row](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800011705031001502539B&from=PC) and [adjacent view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800011705031001477829B&from=PC) show unobstructed grass-block stalls. We set the existing lamp behind the middle car and dropped the short raised kerb across its exit. The exact lamp and post positions are estimates. Neither change opens a route into a garden.

## West drive and fountain

[Look north across the first crest](../index.html#survey/-792.21/166.8/1/-17/70/2.27). The 3 May 2017 [triangle of covers](https://mapsv0.bdimg.com/?qt=pdata&pos=4_4&z=5&sid=09004800011705030959462499B&from=PC), [reverse approach](https://mapsv0.bdimg.com/?qt=pdata&pos=4_4&z=5&sid=09004800011705030959487349B&from=PC) and [pair of inlets](https://mapsv0.bdimg.com/?qt=pdata&pos=4_13&z=5&sid=09004800011705030959462499B&from=PC) locate six circular covers and two rectangular grates on the road mesh. Their spacing is fitted to the existing yellow teeth. They reuse existing textures and add 48 triangles in full and 32 in compact when measured on road 457 alone.

The [northern parked row](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800011705030959487349B&from=PC) and [next western section](https://mapsv0.bdimg.com/?qt=pdata&pos=4_3&z=5&sid=09004800011705030959577689B&from=PC) include cars facing the drive. Three cars now face outward at Z 170.8, 176.5 and 222.9 to provide more turning room beside the [central cords](haiqing-west.md). The exact headings and occupied bays remain estimates. All cords, parking centres and vehicles remain. Around the [fountain](haiqing-evidence.md), the 17 cars can already pull or back out and join the one-way loop by following the bend.

## Repeat the check

Run `node tests/haiqing-bays.cjs` with Playwright and a local source server at `RIDE_URL`. The test approaches each car from a clear boarding position, selects the parked car, drives it, stops in a lane and gets out. It isolates moving traffic and restores the original parked row between trials. The inputs are fixed 50 ms steps. Desktop Chromium and compact touch WebKit each passed 17 fountain, 12 west and three east departures with at least 8.10 m net displacement and no WebGL errors. The check covers these 32 cases in dry conditions. It does not model other drivers yielding or validate current occupancy.
