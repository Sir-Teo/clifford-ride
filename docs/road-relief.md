# Keeping the pavement above the terrain

[The entrance circle](../index.html?quality=compact#survey/-154/-638/223/-14/64/4), [福宁路](../index.html?quality=compact#survey/1170/229/182/-10/64/2) and [the lake path](../index.html#survey/498/822/85/-18/64/2.4) all had places where the ground rose above the ride surface. The original roads sampled elevations along their edges. A high point inside a triangle could still cover the paving between samples.

[Road relief](../road-relief.js) checks the original cells against the three directions of the elevation mesh. It cuts affected triangles at the ground ridges, then keeps the higher of the original paving and a surface 35 mm above the ridge. The contiguous face shares the same edge points. This matters near the western gate, where a contact point on an unsplit edge could fall between two faces after rounding. Road markings follow the same cuts and stay 9 mm above the road. The material coordinates, road widths and route lengths stay in metres.

Eleven [tight turns on nine paths](../path-bends.js) have a separate correction. The old capped mitre clipped the outside of each turn. The new path rounds the outside of the waypoint and makes a tighter arc on the inside. The game still uses the original centre lines for routing.

## Follow the water

* Enter at the [south shelters](lake-access.md). On the [straight section east of the sails](../index.html#survey/450/822.95/91/-7/64/1.71), the paving now has a narrow stone edge above the slope. At the [east bend](../index.html#survey/581/751/351/-12/69/1.73) the path rises through trees, then [levels out above the water](../index.html#survey/539/656/357/-10/64/1.73).
* [The west junction and east dam](reservoir-grade.md) connect the two approaches to the 七盏灯水库 causeway. The bank descends to the underlying terrain.
* [金山大道西](jinshan-bank.md) follows a thin strip between the reservoir and motorway. The [overhead view](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227739/427194) and the Baidu panoramas show continuous lanes on the bank. The old elevation model dropped the centre below the 5.99 m game water level. The new fit keeps both sides above 6.9 m. The height is an estimate.

### Interpreting the lake climb

The [south apron and marina](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427190), [eastern edge](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227775/427190) and [northern end](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227774/427190) show a heavily wooded bank. The waterside opening beside the red roof is lakeward of the mapped path. The [view from 环湖北路](https://map.baidu.com/@12617161.01,2610636.61,19z#panoid=09004800121705021551490609B&panotype=street&heading=265&pitch=0) also shows dense greenery. The path follows the original OpenStreetMap line under the trees. The [grade](../lake-climb.js), stone retaining walls, guards, openings and [branch heights](lake-view.md) are estimates for the ride. Aerial imagery cannot establish their exact locations or public access.

At the sharpest tilt the original 12 m grid produced a height difference of 1.48 m across a 2 m path. The game now carries the paving along the upper bank. The surface tests sample the two reconstructed runs at distances 66–211 m and 248–442 m from the southern junction. The final metres join the old slope towards the causeway. In browser checks a simulated rider followed the path from 2 m to 452 m and back to 5 m in both modes. The test steered towards the next point and let the game move the bike and resolve collisions.

## Reproduce the checks

Run the dense scan from the repository root.

```sh
DENSE_ROADS=1 node --test tests/road-relief.test.mjs tests/path-bends.test.mjs tests/reservoir-grade.test.mjs tests/jinshan-bank.test.mjs tests/lake-path-trees.test.mjs
```

The road test builds both graphics modes and samples 6,001,129 points in each across all 1,115 prepared lines. Sample spacing is at most 55 cm, with the outside samples 12 cm in from the edges. In each mode 23,195 samples fall inside the cut polygons for the separate tunnel or expressway meshes. All other samples found a street, kerb or path triangle above the terrain. The dedicated switchback test also checks both arms to within 2 cm of the edge. These are discrete geometry checks. They can miss small defects between samples, and they do not inspect vegetation or validate legal access.
