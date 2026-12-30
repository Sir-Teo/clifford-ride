# 福怡路 at the northern exit of the fire station roundabout

[Look north from the ring](../index.html#survey/-483/838/350/-5/65/2.1). The red and white disc faces circulating drivers at the left edge of the median. Road 649 carries traffic toward the island and 224 leads away.

The Baidu camera of 3 May 2017 shows [the sign and clipped trees](https://mapsv0.bdimg.com/?qt=pdata&pos=1_7&z=4&sid=09004800011705031016156699B&from=PC) above [a low lime-green bed](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=4&sid=09004800011705031016156699B&from=PC). The [east camera](https://mapsv0.bdimg.com/?qt=pdata&pos=1_5&z=4&sid=09004800011705031016128499B&from=PC) and [lower view](https://mapsv0.bdimg.com/?qt=pdata&pos=2_5&z=4&sid=09004800011705031016128499B&from=PC) confirm which lane the disc faces. Current conditions are unverified.

The [model](../fuyi-nose.js) estimates the pole position and height, 78 cm disc and 7.24 m of low planting using the in-game median edges. The existing taller trees and both footways remain. The temporary rope and cones are omitted.

[Geometry checks](../tests/fuyi-nose.test.mjs) cover orientation, path clearance and a 270 triangle limit. In desktop Chromium and touch WebKit the [drives](../tests/fire-island-drive.cjs) through 649–648–647 and 647–648–224 passed with at least 1.81 m clearance. All 16 [pedestrian turns](../tests/fire-corners.cjs) passed per browser.

## Returning south of the station

The unlabelled game roads 646 and 645 form the short one-way return off the fire station roundabout. They share the 福怡路 street name. A through-traffic simulation found that the two square corners caused the rear of a coach to sweep through a parked vehicle. The maximum simulated overlap was 2.37 m. The [turn planner](../traffic-turns.js) now signals before the first corner and slows on the approach. One [half-circle](../junction-path.js) spans the two arms. Its radius of approximately 7.55 m is fitted to the game road and six parked cars. The model does not establish an actual bus route.

The [traffic replay](../tests/fuyi-yue-traffic.cjs) left 32.8 cm between the coach and the nearest parked body. The [driving test](../tests/fire-island-drive.cjs) also drives the return with ordinary steering and throttle and exits on 645. It covered 57.64 m between the two start and stop positions on both browser profiles.
