# Gate 1 and the round lawn

[Zoom in on the courtyard](../index.html#explore/287/-154/6). The two booths beside 学院路 mark the ends of the drop-off loop. Take the gap between the hedges, pass the flag on either side and cross the drive to the round lawn. Follow the east walk to Administration or turn north at the west end of the lawn for the [bus yard](bus-yard-surface.md) and Gate 5.

At [00:04.30 and 00:05.10 in the CA film](https://www.bilibili.com/video/BV1ft411Q7r5/?t=4), the flag passes across the centre of the shot. Four separate curved lawns and a central grass disc frame the broad paths. The [forecourt film guide](forecourt-film.md) compares the cross bands with later shots. See the [entrance photographs](academy-entrance.md), [driveway views](academy-drive-gates.md) and [programme search notes](wechat-sources.md#division-and-event-searches) for the gate and approach.

The [shared entrance plan](../academy-entrance-plan.js) locates the gatehouses, columns, flag and six palms. The 3D model and both maps use these estimates. Lawn radii and clearances follow [the existing paving and coping](../academy-lawn.js). At walking scale the map draws the actual path shapes in place of the dashed centre lines. The planner retains roads 408, 409 and 581–584. [Canvas tests](../tests/academy-entrance-map.cjs) check the gate opening, both driveways, all four lawn sectors and the bus walk.

## Download measurements

The [Pages packer](../tools/pages/map-pack.mjs) encodes tree and height differences as printable digits. Coordinates with more than two decimal places can refer to an identical value within the last 1,024 coordinates. The [reader](../tools/pages/map-unpack.js) also accepts the earlier delta format and plain snapshots. The build restores the survey and compares it with the original before writing the file.

Compared with e3ec329, the packed map went from 637,111 to 590,299 bytes under Node gzip. Cold street map JavaScript grew from 51,232 to 52,721 bytes across the same five files. That saves 45,323 bytes combined. Actual transfer sizes vary with server compression. [Snapshot tests](../tests/map-snapshot.test.mjs) compare all restored data and route elevations, including precision at the reference window boundary.
