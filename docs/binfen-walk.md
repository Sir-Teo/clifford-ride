# Walking below 祈福缤纷汇

Two openings in the shopping podium bring the nearest street-map starts closer to seven tower markers. Distances are horizontal, measured to the centre of each mapped footprint. The residential lobbies sit [above the shops](tower-elevations.md).

* From 学院路 follow [Food Street Gate 3](wonderland-west.md) east under the bridge, on the north side of the divider. The adjoining Baidu frames locate the bowl sign, bridge and inner court. The line ends before the shop windows. Starts for towers 10–13 move inside the approach.
* From 鸿福路 walk north under the [red arcade portal](estate-north-gaps.md), east of the striped divider. The line stops before the back wall. Towers 14, 17 and 18 now start along this court. For 18座 the distance falls from 66.0 m to 25.9 m.

The 1.4 m width estimates a clear walking strip for map movement. The [film sequence](wonderland-crossing.md) leaves a gap between the courts and the interior, so the walks return to their own streets. Neither provides access up to the towers.

Run `node tests/binfen-walk.cjs` and repeat with `WEBKIT=1` on a local source server. The two walks start four metres inside each route's far end, return to the road and walk back. Both full Chromium and compact WebKit completed 117.62 m at Gate 3 and 86.34 m at the south arcade, with zero lateral drift and a maximum step of 7.43 cm. The two map records occupy 157 bytes together as a JSON array. They add no 3D geometry or textures.
