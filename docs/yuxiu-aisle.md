# 毓秀小学 · Downhill to 晋景路

The twelve cars beside the courts share one downhill exit. Pull straight out of a grass-block bay, turn left onto the concrete and follow the chains to the raised barriers. Cross the zebra stripes and turn right onto 晋景路.

## Evidence and limits

Three Baidu street views from 3 May 2017 cover the same drive.

- At the [upper hump](https://map.baidu.com/@12615418.95,2611238.61,19z#panoid=09004800011705031027139539B&panotype=street&heading=277&pitch=0&l=19&tn=B_NORMAL_MAP), cones and the school crossing mark the end of the approach.
- [Midway downhill](https://map.baidu.com/@12615376.26,2611244.99,19z#panoid=09004800011705031027002719B&panotype=street&heading=281&pitch=0&l=19&tn=B_NORMAL_MAP), the parked cars face the concrete strip. Red-banded posts separate the footway on the wooded side.
- The [lower crossing](https://map.baidu.com/@12615335.26,2611253.44,19z#panoid=09004800011705031026521599B&panotype=street&heading=280&pitch=0&l=19&tn=B_NORMAL_MAP) is visible between two raised arms. Looking uphill from here shows the first bays and the lower speed hump.

The [drivable strip](../yuxiu-parking.js) follows the existing [concrete and barrier placement](../yuxiu-drive.js) for about 92 m from the kerb to the upper hump. Its limits are estimated from the chain line and grass-block edge, 2.85 m north and 3.9 m south of the model centreline along the local z axis. The fit uses the existing [school alignment and grade](yuxiu-evidence.md). Baidu coordinates are only used to locate the photographs. The footway, courts and school gate remain outside this connection. Current access rules are unknown.

## Checks

[Geometry tests](../tests/yuxiu.test.mjs) sample the strip against the rendered concrete and check its boundaries. Run `node tests/yuxiu-aisle-drive.cjs` with the local source server. The [driving test](../tests/yuxiu-aisle-drive.cjs) selects each parked car from a reachable door, drives without reversing, stops in the northbound lane of road 20 and steps out. It uses 50 ms inputs on desktop Chromium and compact WebKit. Parked cars remain solid and moving traffic is paused.
