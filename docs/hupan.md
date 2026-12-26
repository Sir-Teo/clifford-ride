# 湖畔豪庭 · 豪景西路

[Ride north](https://teozeng.dev/clifford-ride/#haojing) for 485 metres or [compare the plans](https://teozeng.dev/clifford-ride/layout.html#hupan). The guided ride takes about three minutes. [Watch a 12-second pass](https://teozeng.dev/clifford-ride/tour.html?street=haojing) to see the two frontages from the bike. Drag to look around. Steering or braking takes over from the guide.

## Counting the two rows

The original game put 50 narrow houses west of the road and 27 broad houses east of it. It repeated a single pool size in 22 plots on the east. Some of those pools fell in the gaps between the houses.

The [看房网 aerial gallery](https://m.kfang.com/gz/xiaoqu/109598.html), the public previews of [Andy’s 24 May 2022 flight](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=35) and [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) show the breaks between roof groups. The longest straight part of 豪景西路 fixes the axis. Count south toward the high-rises, restarting at each transverse gap.

| Side | North to south, homes per group | Total |
| --- | --- | ---: |
| West, narrow upper floors | 8 · 8 · 8 · 8 · 8 · 6 | 46 |
| East, wider gardens toward the lake | 6 · 4 · 4 · 6 · 6 · 6 | 32 |

The sum matches the 78 buildings listed by [链家](https://news.lianjia.com/gz/xiaoqu/2110343238599353.html). [58同城](https://mfang.58.com/gz/xinfang/xq100449831/xiangqing/) also reports 78 households. Neither count locates an individual entrance. The western row ends earlier. The eastern group nearest the towers extends almost to the junction.

## What to look for

- In the [view across the western gardens](https://image1.kfangcdn.com/prod/garden/f94cbb1135cc412cb852ae34434aaf2a.jpg-f800x600w), each high wing stands beside a lower covered terrace. Glass rails and shaded ribbon windows face the garden. Underneath are a row of condensers, a red tiled canopy and a bowed patio with steps down one side.
- The [opposite façades](https://image.kfangcdn.com/prod/garden/a9f3425181bf49eeb917f024a9cc0858.jpg-f800x600w) show a mix of enclosed and open balconies on three main levels. [01:10](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=70) and [02:45](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=165) help distinguish the roof decks, garden setbacks and terrace outlines. The visible rooftop fittings include collectors, curved rooflights and planted beds.
- The [street photograph](https://image.kfangcdn.com/prod/garden/97f1b313b7854d488922af4614ede1ca.jpg-f800x600w) shows red and buff concentric paving, a centre joint, palms and vehicles beside garage entrances. The game follows the road mesh with a repeating pattern. The radial joints, wear and 24 parked vehicles are illustrative.
- [The cross path](https://image4.kfangcdn.com/prod/garden/ecfbc61824274799ae6608a79c21a15c.jpg-f800x600w) has clipped hedges, a stone base and high white walls. Four mapped paths enter the site. The other connections follow inferred gaps in the rows. The game does not establish real-world public access.
- [01:45](https://www.bilibili.com/video/BV1bR4y1w7YC/?t=105) helps distinguish narrow, transverse and rounded pools. The game places 23 basins on each side. Tree cover obscures some yards. Pool count, individual shapes and depths, building dimensions, finishes, car positions and furnishings are estimates.

Only public storyboard samples were accessible for the Bilibili flight. The photographs and tiles served as visual references. All new surfaces and geometry are generated in the game.

## Checking the reconstruction

[Plot limits](../hupan-site.js) use the game's local metre coordinates, with east positive X and south positive Z. The coverage of the overhead check was XYZ zoom 18, column 213592, rows 113885–113888. Aerial parallax makes roof edges unreliable at ground level. The model leaves space around all four mapped footpaths. A location in a group is a drawing index and has no connection to a postal address.

The source export stays unchanged. A runtime overlay replaces 77 outlines and adds the 78th. The renderer, collision boundaries, planner and comparison maps use the revised geometry. Terrain varies across each plot, so the decks use sampled heights and some western garage thresholds sit below the front doors.

Run these checks from the repository root. The browser test needs a server on port 8791.

```sh
node --test tests/hupan-*.test.mjs
CHROMIUM_PATH=/usr/bin/chromium node tests/garden-ride.cjs '#haojing'
python3 -B tools/layout_overview.py hupan.png --tiles 18 213591 113885 3 4 --scale 2
```

The earlier plan uses the same command on revision `91f7cc5`. Both plans show the game and use map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Tree crowns are symbolic.
