# Which isolated roads merit a junction review?

The Cruise graph now has **871 roads in 54 groups** when ignoring direction. Forty-six groups contain just one road each. These counts describe simulated routes. They establish no right of access.

## Recovered loop junctions

The first overlay left 48 roads isolated. Its matcher rejected repeated coordinates, even when a one-way loop ended at its original OSM node. [The new check](../tools/junctions.py) checks each simplified span of a one-way ring independently. It requires the same closing node ID, unique interior points, the original direction and a projected error of at most 40 cm. The shared-node, access and restriction checks still apply.

| Spur and loop | Shared node | Result |
| --- | --- | --- |
| [403](https://www.openstreetmap.org/way/906950758) and [113](https://www.openstreetmap.org/way/166177197) | [8421731445](https://www.openstreetmap.org/node/8421731445) | The largest group gained one road and now has 748. |
| [46](https://www.openstreetmap.org/way/102470120) and [118](https://www.openstreetmap.org/way/199892200) | [1183403043](https://www.openstreetmap.org/node/1183403043) | A separate group grew from 45 roads to 46. |
| [458](https://www.openstreetmap.org/way/1289126886) and [455](https://www.openstreetmap.org/way/1289126883) | [11953856495](https://www.openstreetmap.org/node/11953856495) | Both were already connected. This restores a direct turn. |

The six ways above are tagged residential. Two further turns were missing from the gate roundabout, a tertiary one-way street.

| Approach and roundabout | Shared node | Result |
| --- | --- | --- |
| [67](https://www.openstreetmap.org/way/102472344) and [120](https://www.openstreetmap.org/way/199893954) | [13126331493](https://www.openstreetmap.org/node/13126331493) | Traffic can enter the circle from the west and leave it going west. The previous false dead end made a car turn around in the rider’s path. |
| [327](https://www.openstreetmap.org/way/865809831) and [120](https://www.openstreetmap.org/way/199893954) | [8070385687](https://www.openstreetmap.org/node/8070385687) | Southbound traffic can enter. Leaving via the north approach would be against the stored direction and is tested separately. |

The snapshots show no blocking node tags, explicit grade separation or matched restriction at these turns. [Restriction 11818802](https://www.openstreetmap.org/relation/11818802) refers to the other end of road 327 at node 8070385685. The route follower does not implement general turn restrictions. The [simulation test](../tests/navigation.test.mjs) enters, completes a lap in the permitted direction and leaves each loop via its two-way approach using [the game’s actual route follower](../follower.js). This tests turn selection. Local vehicle clearance, elevation and physical access still require independent checks.

## The remaining 46 isolated roads

| Cases | Evidence and next check |
| ---: | --- |
| 11 private access cases | Road 498 is [private](https://www.openstreetmap.org/way/1289142014). Ten alleys, including [蝶舞九街](https://www.openstreetmap.org/way/1289129612) and [康怡五街](https://www.openstreetmap.org/way/1289129617), only share highway nodes with that road and [青怡路](https://www.openstreetmap.org/way/102472369), also private. Leave these connections out. |
| 1 class mismatch | Road 717 near the lake fits [way 1469208930](https://www.openstreetmap.org/way/1469208930) geometrically. The export says service and the extract says residential. Verify the revision and access at [node 13474336298](https://www.openstreetmap.org/node/13474336298) on 环湖北路 before considering a join. |
| 1 layer filter | [Road 1037](https://www.openstreetmap.org/way/1558769208) has layer 1 and leads to a bridge. Check elevations before any turn. |
| 24 map edges | At least one endpoint lies on the export boundary. Full-way matching failed. Inspect wider extracts and clipping before inferring a missing junction. |
| 9 other reviews | Inspect neighbours in the CSV. For example, [road 1](https://www.openstreetmap.org/way/102345067) meets primary roads and a [tunnel](https://www.openstreetmap.org/way/403116843) excluded from Cruise. Leave that separation intact. |

## Reproduce locally

Use Python 3.9+, Node 22.7+ and the two local XML snapshots identified by SHA-256 in [building evidence](building-evidence.json).

```sh
python3 -B tools/cruise_islands.py west.osm east.osm > cruise-islands.csv
```

The [audit](../tools/cruise_islands.py) uses the game’s corrected geometry, Cruise filter and undirected graph. It compares original road records against projected OSM ways by class, endpoints, name, direction and the junction tool’s ordered simplification check. A class mismatch is a weaker geometric lead only. CSV indices are zero-based. Each neighbour entry gives a shared node, another way and its status. A filtered neighbour falls outside the repair tool’s criteria. Snapshot tags cannot establish current barriers, cycling permissions or grade separation.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Retain attribution with exported CSV data.
