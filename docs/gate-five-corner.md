# From the zebra to 5号门

[Look across 学院路 from the zebra](../index.html#survey/242.2/-298.8/79/-11/64/1.84) and [turn north on the school side](../index.html#survey/245.7/-298.8/27/-15/65/1.84). The grey flagstones wrap around a planted corner to meet the raised footway. A dark wheeled bin stands against the greenery. Walk past it, turn right through [the wicket](../index.html#campus/wicket), then left behind the booth to reach the avenue.

## Photographs and estimates

The 3 May 2017 Baidu [view from the crossing](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800011705030930372579B&from=PC) places the bin on paving between the tree and the zebra. [The oblique view from the south](https://mapsv0.bdimg.com/?qt=pdata&pos=4_6&z=5&sid=09004800011705030930386119B&from=PC) shows a rounded corner with low greenery around a mature trunk. In the [20 February 2024 street photograph](https://www.eol.cn/guangdong/gdjc/202402/W020240221648550764428.jpg) from the [祈福新闻中心 report published by 教育在线](https://www.eol.cn/guangdong/gdjc/202402/t20240221_2559117.shtml), a narrow border separates grey flags from the driveway beside the yellow hatch. The photo dates differ. See [Gate 5](gate-five.md) for the open gate configuration.

The 2.8 m radius, kerb section, bin position, extent of planting and continuation of the tile pattern are estimates. A trunk previously against the fence moves into the planted corner. The stock fence, crossing station and opening widths stay in place. The last stretch of pavement uses the same raised level in both graphics modes so that the compact pavement does not dip below the player before the wicket.

## Checks

Run `node --test tests/gate-five-corner.test.mjs tests/college-gates.test.mjs tests/xueyuan-planting.test.mjs` to check the support under the wheels, the pavement join, the planting and clearance through both openings. The pedestrian walk in `tests/campus-walk.cjs` follows the west footway from booth 28, crosses at z −298.8, then follows the wicket route to room 105.
