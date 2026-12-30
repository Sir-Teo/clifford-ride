# Tennis court east of the garden on 688

[Look north over the baseline](../index.html#survey/814/246/1/-21/75/7) or [approach from the garden](../index.html#survey/800/226/90/1/60/1.8). From the eastern portico follow the right edge of the pool north, turn east at the garden midpoint and cross the lawn. The pale path meets the west edge of the court beside the net.

## Evidence

Esri Wayback [6049](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/6049/19/227768/427194) and its [western neighbour](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/6049/19/227768/427193) show a north–south green rectangle with paired sidelines, service boxes and a pale approach from the west. Compare [4756](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/4756/19/227768/427194), [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227768/427194), [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227768/427194) and [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227768/427194). The rectangle persists, though foliage and shadow obscure much of the later paint. These are release IDs. See [the neighbouring wings](ridge-court.md) for nearby capture dates, the two 2017 Baidu angles on 福华路 and the map alignment. Neither of those cameras sees through to the court.

The [Bilibili aerial at 3, 6 and 9 seconds](https://www.bilibili.com/video/BV18R4y1A7tP/?t=3) shows the street axes and distant wooded hills. Neither that sequence nor the [villa views](https://www.bilibili.com/video/BV1nP4y1F7Xw/?t=3) resolves this net or identifies the premises.

## Reconstruction and checks

Local metres east and south of 113.323 E, 22.9652 N put the court at roughly x 806–824 and z 208–244. The model uses doubles proportions. Paint, post and net condition, exact grade and the 22 m path length are estimates. The lawn connection to the formal beds is playable. Real public access and current use remain unknown. The pale rectangular feature immediately east has no confirmed purpose and remains unmodelled.

The [grading checks](../tests/ridge-court.test.mjs) cover roads 683 and 688 and the adjoining section of 698. The [court checks](../tests/ridge-tennis.test.mjs) cover the level playing surface, ramp, net, planting clearance and 94-triangle ceiling. Existing plants and the club net material are reused. The [walk from 688 and back](../tests/estate-ridge.cjs) now covers 511.21 m including both sides of the net. Full Chromium and 390 × 844 touch WebKit retained the same walker, with a largest height change of 10.07 cm per tick and no WebGL errors.

## Approach from the lawn

A second check of the two 6049 tiles above shows the pale approach ending in the trees. It does not establish an uninterrupted paved path to the pool or the use of the rectangle east of the court. The walk still crosses grass. The narrow white centre strap is inferred from typical tennis equipment.

Near the court, [look west](../index.html#survey/807/226/270/-8/72/1.7). The old metre strips sampled the edges correctly but cut through the slope inside the path. Sampling the interior of the old triangles at 1% intervals found up to 9.24 cm of separation from the walking surface near x 803.65, z 226.33. Four panels now follow the two terrain diagonals and the intervening grid boundary. The measured maximum separation at the same sampling density is below 0.01 mm, apart from the deliberate 17 mm step onto the court. The court, path and net together use 94 triangles, down from 126. Both browser profiles repeated the 511.21 m return walk without measurable sideways drift.
