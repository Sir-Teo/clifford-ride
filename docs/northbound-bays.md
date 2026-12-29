# 祈福大道 · The northbound median

From the [angled row facing the median](../index.html#survey/-125/403.5/287/-9/65/1.8), follow road 17 north to the [zebra below the circle](../index.html#survey/-125/155/317/-6/64/1.86). The [opposite carriageway](south-avenue.md) goes south.

## What the photographs show

The 3 May 2017 Baidu street survey shows [diagonal white bay lines on pale paving](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705030952227549B&from=PC) beside the asphalt. [North of the mast](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705030952183589B&from=PC) and [beside its base](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705030952169939B&from=PC) a low planted edge backs the cars. Rectangular panels with dark seams recur near local [Z 396](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705030951546539B&from=PC), [Z 511](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705030951372449B&from=PC) and [Z 616](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705030951217389B&from=PC). The [southern view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705030950501429B&from=PC) suggests a small break in the planted edge.

The camera track shifts east from approximately X −128.38 at Z 200 to −125.86 at Z 814. We followed the game road edge on one side and the existing straight row of parked cars at X −134.9 on the other. The 2.9 m pitch comes from the model. The height above terrain of 13.8 cm meets its road surface. The seam positions use the nearest camera stations. The planting depth, break width, lamp spacing and panel sizes are estimates. The photographs cannot establish present parking rules or a through path across the median.

## Clearance and checks

The first departure audit flagged cars from Z 173 to 515. Lamps, trees and generic furniture occupied several reversing paths. Eleven lamps and the affected planting now sit behind the stalls in the same instance order. Four generated benches and two bin pairs were omitted in the parking strip. The marked runs extend from Z 150 to 474.25 and 492.55 to 837. The [two cross lanes](../index.html#survey/-124/469/200/-15/67/2.3) keep their own driving surfaces. Both end zebras remain clear.

Run `node --test tests/northbound-bays.test.mjs` for 720 tyre contacts per profile, crossing limits and the geometry budget. The new module uses 1,863 quads, 1.85 KB gzip and existing textures. Run `node tests/south-avenue.cjs` with Playwright and `RIDE_URL` pointing at a local source server. The test isolates moving traffic and restores each car after stopping and getting out. Desktop Chromium and compact touch WebKit each completed 180 northbound and 251 southbound departures with no WebGL errors. The shortest northbound displacement was 14.12 m or more. Three cars closest to cross lanes 21 and 619 leave with their own row onto 17.
