# 山泉居 · Two entrances beside the pool

[Approach the northern lodge](../index.html#survey/-1123/128.8/270/-3/82/2), or [look back at the southern lodge](../index.html#survey/-1147/206/97/-3/75/2). Both turns lead from the [school crossing](spring-approach.md) into the same residential loop. Each lodge is on the pool side. Both entrances are open in the ride.

## Evidence

The Baidu street sequence was recorded on 3 May 2017. Matching the pool, the curve of the lane and the end walls of the housing blocks places these gates at the two eastern ends of the [山泉居 crescent](shanquan-evidence.md).

| View | Visible details |
| --- | --- |
| [North from the street](https://map.baidu.com/@12615314.79,2611238.0,19z#panoid=09004800011705031026447989B&panotype=street&heading=270&pitch=0) and [from the bend](https://map.baidu.com/@12615282.91,2611234.21,19z#panoid=09004800011705031040103459B&panotype=street&heading=94&pitch=0) | Pale windowed lodge beside the water. White sedan, yellow hatchback on the opposite side and scooters near the outer gate. |
| [Inside the north gate](https://map.baidu.com/@12615290.62,2611235.12,19z#panoid=09004800011705031040084439B&panotype=street&heading=98&pitch=0) | Three gold diamonds on each open black leaf. Pale stone piers with two cap courses. Red and white boom on an ochre cabinet and a short fixed rail opposite. |
| [South from the street](https://map.baidu.com/@12615303.72,2611153.48,19z#panoid=09004800011705031039413949B&panotype=street&heading=267&pitch=0) and [at the entrance](https://map.baidu.com/@12615295.2,2611152.91,19z#panoid=09004800011705031039390239B&panotype=street&heading=273&pitch=0) | Glazing on the northern edge of the drive, a square projecting eave and a palm on the water side. A car on each side of the opening. |
| [Reverse angle](https://map.baidu.com/@12615283.23,2611154.23,19z#panoid=09004800011705031039362379B&panotype=street&heading=90&pitch=0) and [closer to the middle of the arc](https://map.baidu.com/@12615274.69,2611156.93,19z#panoid=09004800011705031039343149B&panotype=street&heading=90&pitch=0) | Paired green curved panels over the lodge, brown fabric shade, scooter cluster, bronze crossover and dark car along the inside of the bend. |

## Model choices

[The two lodges](../shan-gates.js) use a common frame mirrored across the pool. Window spacing, the rail width, the small gold motifs and the heights of the canopies are estimates. The camera track is offset from the model road as described in the [crossing notes](spring-approach.md). The photographed vehicles are a snapshot. Seven cars follow the curve or the straight approach. The count and colours of the six scooters are illustrative.

Looking west [inside the gate](https://map.baidu.com/@12615290.62,2611235.12,19z#panoid=09004800011705031040084439B&panotype=street&heading=258&pitch=-9) and [one camera farther in](https://map.baidu.com/@12615282.91,2611234.21,19z#panoid=09004800011705031040103459B&panotype=street&heading=245&pitch=-9), the backs of the two white cars and the yellow hatch face the north entrance. Their [parked headings](../tests/one-way-parking.test.mjs) follow the inbound arm towards [the fork with road 12](shan-forks.md). The outer car beyond that fork stays on the two-way curve. A driver approaching the no-entry discs from there can turn into road 12.

The [geometry tests](../tests/shan-gates.test.mjs) check corners of both structures, every apron patch, vehicle support and the two riding lines through the gates. They also check that the older diagonal parking templates cannot return through a lodge. Both renderers use the same walls, paving and vehicles.
