# 福怡路 · the walk past 康怡雅园

[Approach the pointer](../index.html#survey/-492.5/551/210/-3/57/2.4), [follow the first yellow strip](../index.html#survey/-492/568/181/-8/65/2.2) and [look at the second tree bed](../index.html#survey/-495/577/245/-12/59/2.3).

This is the southbound half of the residential boulevard inside 祈福新邨. The route passes the signed [康怡雅园 entrance](fuyi-board.md), the [I/J garden gate](kornville-court.md) facing the end of lane 1097 and the villas' continuous iron fence opposite 康怡居. The two road humps flank the garden gate. The photographs show the gate closed and the kerb unbroken. Neither reveals zebra paint here. The public road and the private lane retain separate approaches.

## What can be seen

* Baidu's 3 May 2017 panorama through the gate shows both [north](https://mapsv0.bdimg.com/?qt=pdata&pos=4_12&z=5&sid=09004800011705031015217909B&from=PC) and [south](https://mapsv0.bdimg.com/?qt=pdata&pos=4_4&z=5&sid=09004800011705031015217909B&from=PC) yellow triangles, with a round lid just short of the latter. The [close north end](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800011705031015187589B&from=PC) and [close south end](https://mapsv0.bdimg.com/?qt=pdata&pos=4_13&z=5&sid=09004800011705031015232939B&from=PC) show the gap at the curb. The two bands survive on [Esri Wayback 12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227773/427175).
* The green [arrow](https://mapsv0.bdimg.com/?qt=pdata&pos=3_1&z=5&sid=09004800011705031015168259B&from=PC) and [reverse](https://mapsv0.bdimg.com/?qt=pdata&pos=3_13&z=5&sid=09004800011705031015148949B&from=PC) resolve the head, pale border, rule and two lines. The rendering uses 康怡 5 and KANGYI as estimated text based on the facing street and [matching signs](fuyi-wayfinding.md) farther north. The small lettering is indistinct.
* The middle [paired drain](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800011705031015200599B&from=PC) sits just beyond [the rooted tree](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705031015200599B&from=PC). Another [pair and short white line](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800011705031015252789B&from=PC) sit beside the southern flare. Kerb lamps stand near the upstream and downstream edges of the gate lawn. Parked vehicles seen on the walk side vary by date, so two original placeholders move into the [later transverse layout](fuyi-villa.md), clear of the first table.

## Placement and checks

The photo positions drift several metres against the [2025 aerial](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227773/427175). The lane axis at z 592 fixes the gate. Scaling along the same curb puts the tables around z 577 and 607. Each uses two rows of twelve points across 8.1 m, an estimated 5 cm rise and working wheel contact. The root beds bulge at z 560, 582 and 611. The shape of each exposed root, path width, ironwork, lamp stations and tree and sign offsets are estimates. The curb stays straight while the paving and ride height follow a moving strip behind the trunks. The ends return to the ordinary straight walk clear of the earlier turnout.

Run `node --test tests/fuyi-verge.test.mjs tests/drains.test.mjs tests/speed-humps.test.mjs tests/street-lighting.test.mjs`. Checks cover the estate margin, sign direction, tyre heights across each strip, the open ground between footway and curb and three travel lines over the emitted pavement in both qualities.

## The three tree beds

[Look down past the double drain](../index.html#survey/-494.3/579.5/225/-21/64/1.65). In Baidu's 3 May 2017 [middle bed view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705031015200599B&from=PC) the trunk widens near the ground and pale fallen leaves lie among the roots. Compare the [adjacent tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705031015200599B&from=PC) and the [southern bend](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705031015252789B&from=PC). The seven root ridges and twelve curled leaf shapes per bed are estimates. Each bed retains 108 triangles. At the linked view, draw calls stayed at 298 on desktop and 137 on mobile.

The [player replay](../tests/fuyi-verge-walk.cjs) follows the three bends and shifts 36 cm toward the hedge at the second lamp. Full Chromium and compact WebKit each covered 67.99 m in 405 steps, with a largest step of 1.18 cm.
