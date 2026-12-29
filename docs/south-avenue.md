# 祈福大道 · South from the circle

[Back out of the west row](../index.html#survey/-152/161/194/1/66/1.73) or [look towards the tall white mast](../index.html#survey/-152/188/164/12/66/1.73). This is the one-way carriageway numbered 18, south of the [palm circle](avenue-circle.md).

## Western bays

The 3 May 2017 Baidu views [leaving the circle](https://map.baidu.com/@12616363.71,2611183.09,19z#panoid=09004800011705030948497599B&panotype=street&heading=199&pitch=-8) and [beside the west row](https://mapsv0.bdimg.com/?qt=pdata&pos=4_13&z=5&sid=09004800011705030948534789B&from=PC) show pale paving, diagonal white stripes and an open run between the parked cars and the travel lane. The earlier game had grass under the western cars and a raised pavement across their reversing space. The new apron follows the actual game road edge for 90 m. The 2.9 m bay pitch follows the existing parked centres. The 13.8 cm lift above the ground mesh meets a road surface at 15 cm. The measured photographs do not establish precise boundaries, current occupancy or tree species.

Five western cars near Z 159–194 backed into trunks. The two near Z 246 and 823 met lamp posts. A pair of generated bins sat inside another bay at Z 707. Compare the [row near 708](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030950192149B&from=PC) and [southern end near 820](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030950338229B&from=PC). The model moves the verge trees, shrubs and posts behind the parking, leaves out the bin pair and keeps all vehicles and their original headings. Exact plant and post positions are estimates.

## White mast in the median

[From the north](https://mapsv0.bdimg.com/?qt=pdata&pos=1_8&z=5&sid=09004800011705030949037629B&from=PC) and [from the south](https://mapsv0.bdimg.com/?qt=pdata&pos=1_7&z=5&sid=09004800011705030949057579B&from=PC) the pale shaft carries an open circular cage with radial lamps. The [base](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800011705030949057579B&from=PC) and [cabinet](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800011705030949037629B&from=PC) sit in low planting. The camera pair fits near (−155.88, 236.26) and (−155.87, 246.21) in local metres. Bearings toward the base place it between these stations. We centred it in the model median at (−140.12, 241.55). Height of about 27 m, six arms and planting outline are fitted estimates. The photographs do not identify the equipment or its operator.

## Driving and cost

Run `node tests/south-avenue.cjs` with Playwright and a local unbundled game at `RIDE_URL`. This stages a walker within boarding reach, checks selection, reverses under steering, drives south and tests getting out once stopped. Moving traffic is isolated and each original car is restored between cases. The first desktop run completed 243 of 251 departures. After the changes both desktop Chromium and compact touch WebKit completed all 251, with at least 11.67 m between parked and final positions and no WebGL errors. [Geometry checks](../tests/south-avenue.test.mjs) cover 56 tyre contacts on the new surface, both road edges and clearances. The patch adds 552 quads plus fewer than 1,600 triangles for fittings, about 1.7 KB of compressed JavaScript and no new textures.

The same test covers the [northbound median](northbound-bays.md) on road 17.
