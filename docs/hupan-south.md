# 湖畔豪庭 · Hydrant at the south fork

[Look across the east kerb](../index.html#survey/168.84/865.66/13/-20/47/1.32). In the [central camera on 2 May 2017](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021555517409B&from=PC) the red hydrant sits just right of a dark trunk. In the [western view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800121705021555492269B&from=PC) its rounded top and side outlet appear near the left edge above a parked car. The [adjacent panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021555531779B&from=PC) shows where the [fork in the lawn](hupan.md#fork-in-the-south-lawn) joins the pavement.

The old barrel ended 2 cm below the upper collar. The [model](../hupan-south.js) now joins the base, barrel, collar and crown along shared rings. The height of 1.02 m, eight-sided profile, outlet shapes and exact setback are estimates. The existing 36 cm square collision footprint stays in place.

The [geometry test](../tests/hupan-south.test.mjs) checks face direction and verifies that only the buried bottom rim remains open. The hydrant body uses 152 triangles and 81 vertices, down from 180 and 290. Both graphics profiles reuse the existing metal batch. The standalone module grew by 290 bytes with gzip level 9.

Desktop Chromium and mobile WebKit completed the [35.63 m walk](../tests/hupan-south-walk.cjs) via both branches and the circular paving. The largest step was 6.1 mm and neither browser reported a WebGL error.
