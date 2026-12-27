# 鸿福隧道 · Grand Tunnel

Start at [the school bridge](../index.html#hongfutunnel) and hold **W**. The bicycle enters the descent after 22 m. Release the steering keys to follow the left bend. You can steer, turn around or reverse. Two photo stops show [the sign above the portal](../index.html#grandtunnel) and [the blue arrows on the bend](../index.html#tunnelbend). The street display shows the distance to the end of the ramp in your direction.

This is a ride in the game. The photographs show a motor road with 客车专用 markings. The reconstruction makes no claim about real cycling access.

## Evidence and estimates

The [28 December 2022 street survey](https://map.baidu.com/@12616938.28,2612015.62,19z#panoid=09004800122212280843166306P&panotype=street&heading=93&pitch=0&l=19&tn=B_NORMAL_MAP) shows a retaining wall between the school and the mall. The [aerial](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227756/427188) resolves where the central strip begins. The two original surface links are roads 267 and 291. The new [underground alignment](../hongfu-route.js) uses [way 832857996](https://www.openstreetmap.org/way/832857996) in the export’s local projection. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. The database names it 祈福隧道. The lettering uses the photographed 鸿福隧道 and Grand Tunnel.

The [April 2017 report and photographs by 王丰](https://www.sohu.com/a/132622339_711690) give a length of 934 m, a 5% sign at the entrance, and an interior nearly 20 m underground. The mapped covered segment measures 743.4 m. The playable model includes 99.5 m of open approach and 127.2 m of rising exit to meet the game terrain. That makes 970.1 m between the two transitions to level streets. The report gives no survey chainage for those transitions. The garage connection mentioned there remains outside this route.

The height profile below the streets, 6.4 m lining width, 4.85 m centre clearance, fan spacing and light distribution are estimates. See [sign and equipment references](hongfu-gantry.md), [surface planting](hongfu-gardens.md) and [shopping frontage](wonderland-food.md). The warning lamps are static. The wall lighting is baked into the materials. The underground deck has no simulated motor traffic. Surface vehicles and pedestrians stay on their own level.

## Verification

The [cut](../hongfu-cut.js) clips the original terrain and pavement triangles along the open ramps. The height field still supports the surrounding streets. The route tests check the retained verges, roof cover, clearance at the north merge and continuous travel in both directions. The browser test pedals 1,030 m from the start with the real controls in daylight and rainy night modes.

```sh
node --test tests/hongfu*.test.mjs
RIDE_URL=http://127.0.0.1:8791/ node tests/hongfu-tunnel.cjs
```
