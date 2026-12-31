# Around the pool

[Zoom in on the pool](../index.html#explore/363/-235/5). Follow the west wall north, turn right around its end and walk past the starting blocks. The two gaps between the three seating banks lead up to the back row. The small building south of the seating is the [poolside wing](academy.md#the-small-wing-beside-the-pool).

Compare the [CA flight](https://www.bilibili.com/video/BV1ft411Q7r5/?t=99) at 01:39.53 and 01:39.87. As the roof moves out of the way, the dark lane marks extend to the near end. Two narrow crosswise strips interrupt the rows. The [Open Day photograph](https://q3.itc.cn/images01/20250304/aac14e7b7e4d439081b7a174efcf2571.jpeg) and [gallery views](school-pool-water.md) help distinguish the starting blocks from the blue edge of the pool. See the [division search notes](wechat-sources.md#division-and-event-searches) for the distinction between CA and International footage.

The [map](../school-pool-map.js) uses the same [lane centres and seat banks](../school-pool-stand.js) as the 3D scene. The 25 m width, 2.5 m lane spacing, tread depth and positions of the wall ends are estimates. Fine marks appear at 1.5 pixels per metre and rows at 3. The minimap keeps only the deck, water and banks.

## Redrawing while turning

[Road paths](../mini-paths.js) are grouped by paint width for the current 24 m cell. Each starts a fresh subpath. The lake islands and roof holes use the same even-odd fill as before. The [checks](../tests/mini-paths.test.mjs) cover negative cell boundaries, disconnected streets, the narrowing lane, holes, starting blocks and stair openings.

At the south deck, 100 stationary heading changes of 0.03 radians each produced 500 calls to the minimap canvas stroke method, down from 8,100 at commit 50e3225. The counts agreed in desktop Chromium and touch WebKit. This measures canvas calls only. Timing in WebKit was unchanged at the available timer resolution.
