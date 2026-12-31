# D区 · Service pipes beside 福宁路

Compare the [May 2017 Baidu panorama](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=4&sid=09004800121705021713432819B&from=PC) with the [S09 end wall](../index.html#survey/1165.15/148.1/246/-9/42/1.62). A dark pipe rises out of the hedge, passes a red fitting and a yellow sleeve, then turns sideways below a service window. The [第十六街 photograph](https://img13.jiwu.com/xqablum/20/201910/039/394882_m.jpg) shows a similar offset with the lower connection on the opposite side. The red part is interpreted as a short handle. Its shape, the dimensions, finish and repetition across other end walls are estimates. S09 and S11 are [model references](dqu-south.md).

Both elbows now follow the direction of the offset. Previously a mirrored wall left the faces on the short horizontal run pointing inward. A single dark section runs up to the first elbow. Removing one six-sided ring from each of 124 pipes saves 1,488 triangles and 2,976 vertices in each profile. The standalone module grows by 155 bytes at gzip level 9 and uses the same metal buffer.

The [regression test](../tests/dqu-side.test.mjs) checks both turns. A 46 m return walk along the west pavement from (1165.15, 139) to (1165.15, 162) passed both walls in Chromium and touch WebKit, with no sideways drift.
