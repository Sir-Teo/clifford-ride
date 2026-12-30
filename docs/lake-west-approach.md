# Walking 湖景路 between 一街 and 二十六街

[Look north along the east verge](../index.html#survey/120.8/157.5/356/-12/70/1.7). The walk passes behind the lamp and then in front of the steps. At the other end of the road, follow the east kerb around the [booth beside 一街](lakeview-east.md).

On 3 May 2017 the Baidu camera facing the [south entrance](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800011705030936295249B&from=PC) caught the low hedge, white stair rail and a parked two-wheeler between cars. The [next panel](https://mapsv0.bdimg.com/?qt=pdata&pos=2_1&z=4&sid=09004800011705030936295249B&from=PC) shows a pole behind a black SUV. Compare the [parked cars at the planted bank](https://mapsv0.bdimg.com/?qt=pdata&pos=2_1&z=4&sid=09004800011705030936247109B&from=PC) and [the view along the road](https://mapsv0.bdimg.com/?qt=pdata&pos=2_2&z=4&sid=09004800011705030936247109B&from=PC). The photos establish the narrow shared edge. They do not give current parking occupancy or precise pedestrian clearances.

The [offsets](../lake-west-approach.js) are estimates in metres from the game centreline of road 622. The 5 m default changes near the booth, the mouths of the paths to the lake, and the northern parking rows. On the east side the line moves from 5.25 m to 4.19 m between the pole and the stairs. The pavement, building and parking geometry are unchanged.

Desktop Chromium and compact WebKit each passed 92,568 static clearance checks with a 32 cm radius at 10 cm intervals, including both directions and pairs. The [geometry test](../tests/lake-west-approach.test.mjs) checks the stair footprints, lamp and estate boundary. Moving traffic and spontaneous turns require separate checks.
