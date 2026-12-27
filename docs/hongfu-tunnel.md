# 鸿福隧道 · Grand Tunnel

Start at [the school bridge](../index.html#hongfutunnel) and hold **W**. The bicycle enters the descent after 22 m. Release the steering keys to follow the left bend. You can steer, turn around or reverse. Two photo stops show [the sign above the portal](../index.html#grandtunnel) and [the blue arrows on the bend](../index.html#tunnelbend). The street display shows the distance to the end of the ramp in your direction.

This is a ride in the game. The photographs show a motor road with 客车专用 markings. The reconstruction makes no claim about real cycling access.

## Evidence and estimates

The [28 December 2022 street survey](https://map.baidu.com/@12616938.28,2612015.62,19z#panoid=09004800122212280843166306P&panotype=street&heading=93&pitch=0&l=19&tn=B_NORMAL_MAP) shows a retaining wall between the school and the mall. The [aerial](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227756/427188) resolves where the central strip begins. The two original surface links are roads 267 and 291. The new [underground alignment](../hongfu-route.js) uses [way 832857996](https://www.openstreetmap.org/way/832857996) in the export’s local projection. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. The database names it 祈福隧道. The lettering uses the photographed 鸿福隧道 and Grand Tunnel.

The [April 2017 report and photographs by 王丰](https://www.sohu.com/a/132622339_711690) give a length of 934 m, a 5% sign at the entrance, and an interior nearly 20 m underground. The mapped covered segment measures 743.4 m. The playable model includes 99.5 m of open approach and 127.2 m of rising exit to meet the game terrain. That makes 970.1 m between the two transitions to level streets. The report gives no survey chainage for those transitions. The garage connection mentioned there remains outside this route.

The height profile below the streets, 6.4 m lining width, 4.85 m centre clearance, fan spacing and light distribution are estimates. See [sign and equipment references](hongfu-gantry.md), [surface planting](hongfu-gardens.md) and [shopping frontage](wonderland-food.md). The warning lamps are static. The wall lighting is baked into the materials. The underground deck has no simulated motor traffic. Surface vehicles and pedestrians stay on their own level.

## Details along the eastbound ride

[Wang Feng’s entrance view](https://img.mp.sohu.com/upload/20170407/74908346509747819e3abe5d34da2c3e_th.jpeg) shows a red access cover on the right, a grille across the road, rectangular lights on the open ramp and a narrow equipment cupboard just inside. In [the view from the descent](https://img.mp.sohu.com/upload/20170407/c9e8dc8bbfcc4c16979c529ae39d557a_th.jpeg) a continuous white centre line separates the two rows of skewed blocks. There is a small break across the middle of each transverse marking. The opening appears dark from the sunlit approach. In the game, the interior brightens gradually as the eye crosses the portal. The ceiling lamps remain visible at a distance. At night the ramp is darker than the bore.

About 50 m past the lettering, look up at the [two jet fans](https://img.mp.sohu.com/upload/20170407/d0ea36ee21c84259b431d167423b9115_th.jpeg). The barrel bands and paired suspension rods follow the [closer inspection view](https://img.mp.sohu.com/upload/20170407/1dd284e0c96049e19f4e9e320bd6b37e_th.jpeg). [Looking down the long straight](https://img.mp.sohu.com/upload/20170407/4cf05b4683e847e3841f38f01b315388_th.jpeg), the light housings hang from narrow rails, with a separate cable tray along the right wall. [A second view](https://img.mp.sohu.com/upload/20170407/f557edbbdedc4e7bad4e2c5a00046476_th.jpeg) shows the sloping wall returns, metal joints and ceiling reflections. The [lining](../hongfu-lining.js) uses an eight-metre repeating bay. The light pools, lamp housings, soffit and road share the same distance along the path. It is a lighting approximation suitable for both graphics settings.

The [outer wall of the bend](https://img.mp.sohu.com/upload/20170407/469331fbf94846ba8913b5ebb29101f4_th.jpeg) has small paired chevrons, emergency lamps, a segmented concrete ledge and parallel rows of drain slots. Look right as the first chevrons appear to see the [open hose cabinet](https://img.mp.sohu.com/upload/20170407/5c01d757712e4a02b6e7554a902eeb32_th.jpeg). The [fixtures](../hongfu-fixtures.js) show this inspection condition once, with the door folded along the wall. The other doors stay closed. Cabinet locations, lamp spacing, fan supports, paint dimensions, wear and exposure are estimates. These pre-opening photographs establish the equipment types and appearance in April 2017. Current maintenance and operation may differ. The game contains no copies of the photographs.

## Verification

The [cut](../hongfu-cut.js) clips the original terrain and pavement triangles along the open ramps. The height field still supports the surrounding streets. The route tests check the retained verges, roof cover, clearance at the north merge and continuous travel in both directions. The lining tests check the floor seams, cabinet and chevron separation, lamp positions, vehicle clearance and exposure near both portals. The browser test pedals 1,030 m from the start with the real controls in daylight and rainy night modes.

```sh
node --test tests/hongfu*.test.mjs
RIDE_URL=http://127.0.0.1:8791/ node tests/hongfu-tunnel.cjs
```
