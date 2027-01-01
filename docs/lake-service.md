# Service doors south of the basketball court

[Face the passage from 环湖北路](../index.html#survey/536.32/513.16/260/-3/61/1.68). The [court notes](lake-court.md) locate these two tiled blocks on the east bank. The smaller hut across the road is a separate building.

In the 2 May 2017 Baidu sequence the [northern approach](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800121705021551173779B&from=PC) shows three thresholds above the paving. The next camera shows a [paired door and horizontal latch](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800121705021551193889B&from=PC), a [single door with a dark pull](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800121705021551193889B&from=PC) and the [paved passage](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800121705021551193889B&from=PC). The model places the paired leaves in the middle northern opening. This assignment, the single leaves on the less visible building, the 10.3 cm recesses and the height of the thresholds are estimates. Individual room uses remain unknown.

The [geometry test](../tests/lake-service.test.mjs) checks the six thresholds against the sloping paving. All pulls lie inside the existing wall line. The 2.04 m passage and both collision rectangles are unchanged. The two blocks and marker use 366 source triangles, down from 448. The minified module grew by 332 bytes under gzip -9, with no new materials or textures.

Desktop Chromium and touch WebKit started at (533.85, 524.7), entered the passage at z 516.95 as far as x 527.64, returned along the doors and walked through the court opening at x 531.05 before retracing the route. Both covered 71.54 m with a maximum height change of 1.63 cm and no WebGL errors.

### Visibility from the road

From (539, 518) facing the passage, the distance filter could hide the narrow jambs and sills, exposing strips of lawn around the doors. These faces and the five exposed sides of each pull now stay with the permanent wall mesh. The [street-view test](../tests/lake-service.test.mjs) applies the same panel-size filter and compares all of the wall vertices and indices with the near mesh. At portrait width, face the middle door from (539, 512.15) to see the latch.
