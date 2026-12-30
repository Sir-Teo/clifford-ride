# Looking into 康怡雅园 and across the 康怡居 pool

Use **Walk** in any of the five views below to reach the outside of the fence. The photos keep their original cameras. The game keeps the fence, gate and planted verge in place. The selected approaches use shared estate paths. Current public access arrangements are unknown.

## Along 福怡路

All four approaches follow the same 91.2 m stretch of raised pavement west of road 649. Walk south from [the enclosed side gallery](../index.html#survey/-506/367/263/9/61/2.4) towards [the terrace with three red lanterns](../index.html#survey/-510/391/271/8/65/2.15), [the small upper window](../index.html#survey/-512/413/276/14/71/2.2) and [the side balcony](../index.html#survey/-507/461/271/11/69/2.28). Look west through the bars. Trees screen parts of the houses.

In the 3 May 2017 Baidu series the [red hydrant](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705031014456489B&from=PC) fronts the planting, the [three red pendants](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705031014489059B&from=PC) appear above the bars and trunks obscure the [side wall](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705031014535449B&from=PC) and [southern end](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705031015049159B&from=PC). Compare [the Wayback tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227771/427175) and the [Bilibili villa comparison](kangyi-villas-evidence.md). They support the rows of roofs, but foliage hides the exact path.

The [landing helper](../kangyi-foot.js) places the walker at X −499.60, about 4.7 m east of the [closed iron gate](kornville-gate.md). This fit follows the modelled pavement between trunks and parked cars. The cameras face 263°, 275°, 283° and 262° from Z 367, 392, 416 and 458.2 m respectively. These are estimated sightlines. Shifting three landings up to 3 m along the path leaves room for the camera between vehicles parked at the kerb.

## By the pool

[Walk from the east rail view](../index.html#survey/-171/502/269/-5/54/1.85). The 3 May 2017 [left](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030949492789B&from=PC), [centre](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030949492789B&from=PC) and [right](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800011705030949492789B&from=PC) tiles show the line of cars, low planting, iron bars and pale piers. The [pool aerials](kangyi-pool.md) put the water south of the fountain drive. There is no clear public entrance here.

Walk starts at (−174.10, 491.85) facing southwest across the northeast corner. The estimated heading of 236° avoids looking into a parked car. Follow the white pickets west to road 619. The point lies outside the pool and clear of the perpendicular parking row.

## Verification

Run `node --test tests/kangyi-foot.test.mjs` and `node tests/kangyi-foot.cjs` with Playwright and a local server at `RIDE_URL`. The [browser test](../tests/kangyi-foot.cjs) presses Walk on the first villa view, walks past the other three landings and returns. It starts a second walk at the pool, reaches road 619 and returns. The helper adds no geometry, textures or per-frame work.

Full Chromium and compact touch WebKit each covered 182.40 m beside the villas and 86.59 m beside the pool. The maximum height change per step was 10.38 cm. Neither run reported a WebGL error. The five views ranged from 707 to 767 draws on desktop and 263 to 386 on mobile. The helper alone is 363 bytes gzipped.
