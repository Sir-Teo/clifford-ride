# East bank basketball fence

[Look west from 环湖北路](../index.html#survey/544.64/491.51/270/6/65/2.2). The 2 May 2017 Baidu panels show the [corner mesh and hoop](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800121705021551122629B&from=PC) and, across the [panorama seam](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800121705021551122629B&from=PC), paired pale lamps beyond the nearer fence. The [centre view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800121705021551143549B&from=PC) and [southern view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_1&z=5&sid=09004800121705021551159069B&from=PC) show the dark uprights extending above the rail, and the paired lamps on a green standard.

The [model](../lake-court-fence.js) adds a pair at each end of the lake-side fence to complement the road-side fixtures. Four poles, their alignment with the second and eighth fence bays, the 16° downward angle and the 15 cm projection above the rail are estimates. The pale faces are fixed tints. See [the court fit](lake-court.md) for the aerial alignment and the inferred south opening.

Each corner now has one post. The tall standards replace four more posts and the lamp faces use one quad each. The fence and lamps drop from 778 to 746 triangles with no change to the five collision lines. The standalone module is 950 bytes gzipped, compared with 479 bytes for the previous loops measured separately.

The [fence tests](../tests/lake-court-fence.test.mjs) check the paired lamps, posts and clear gate. Desktop Chromium and mobile WebKit each walked from (538.81, 507.7) through the gate at x = 531.04 to the north key and back. Both covered 68.34 m in 284 steps with a maximum height change of 1.64 cm and no WebGL errors.
