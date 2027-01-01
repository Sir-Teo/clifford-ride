# 祈福湖 western lookout

Start at [the east kerb of 环湖西路](../index.html#westbank) and pedal straight towards the red roof. The approach crosses the north–south footpath at the widening in the paving. [The lakeside ride](../index.html#lakewalk) reaches the same lookout around the bend.

## Evidence and limits

[Esri World Imagery over the western shore](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427186) and [the adjoining road tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427185) show a pale approach opening into an irregular fan beneath the trees. Projecting the visible edges with the local origin and scales in `tools/prep.py` gives these approximate positions in game metres.

| Feature | East x | South z |
| --- | ---: | ---: |
| Street approach | 240 | 762.6 |
| Narrow path before the clearing | 258.5 | 763.4 |
| North corner of clearing | 262 | 756 |
| South corner of clearing | 269 | 775 |
| Red roof centre | 283.5 | 767.8 |

The model keeps the existing lookout centre at (283, 768). Tree cover hides sections of the path edges. The imagery provides no reliable heights, capture date or details of the paving, fixtures or planting. The warm stone bands, flush lights and low hedges are interpretations. The ride through the clearing is a game route and says nothing about local cycling rules.

## Construction and checks

The roughly 40 m approach rises from the dropped kerb on road 621 and blends into the existing promenade. Near the lookout the elevation grid places path 718 almost 1.5 m below the deck. Ramps on both sides of the crossing reconcile those levels. The bike and paving sample the same profile. Eleven inset lights share the original 47 markers’ evening cycle. Both affected egret collectibles keep their discovery IDs and now stand on adjoining lawns clear of the new paving.

Run `node --test tests/lake-walk.test.mjs` to check both routes, gradients, plant clearance, water boundaries, light positions and egret placement. In Chrome, a straight pedal run from `#westbank` reached the lookout in both full and compact graphics.

## Western bank mesh

The 100 rows beside the path share 37 shaded vertices per row. All 3,564 squares keep the original diagonal so the 7,840 blades still sit on the same triangles. Sharing the samples cuts the turf buffer from 37,776 to 27,220 vertices before packing, saving 337,792 bytes of used vertex attributes at 32 bytes per vertex. The compact build already merged many repeated points after construction. Its final geometry dropped from 27,251 vertices to 27,220. Both profiles avoid calculating shade at 10,556 duplicate points.

Looking across the lake at [the hedge](../index.html#survey/280/741/95/-16/75/1.8), the before and after captures were byte-identical within each profile. Chromium retained 525 draws and 2,017,730 triangles. Touch WebKit retained 195 draws and 475,311 triangles. In a separate buffer comparison, reading positions, UVs, colours and normals in triangle order gave identical sequences. No changes to the inferred shore or the reference photo alignment were needed.

The [planting checks](../tests/lake-planting.test.mjs) verify the grid coordinates, UVs and triangle indices. The [327.29 m round trip](../tests/lake-west-walk.cjs) follows the bank in both directions from the northern entry past the hedge and the lookout crossing to the southern kerb.

## Looking down at the crossing

The two Esri tiles above show the approach widening west of the red roof, where the north–south path meets the clearing. The model retains that outline and the existing grade. The imagery cannot resolve individual lamps. The eleven inferred lenses used to face the ground, so their single-sided material disappeared when viewed from above. The [approach](../lake-approach.js) now faces the lenses, paving and edge strips upward and the retaining walls outward. The [mesh test](../tests/lake-approach.test.mjs) compares all 6,136 triangle orientations with their normals. Previously 5,056 disagreed.

Sharing five vertices per section on the cross path keeps its 1,216 triangles and reduces its vertex count from 2,432 to 765. This avoids 53,344 bytes of vertex attributes before packing, 2,275 floor calls and 996 direct ground samples per build. The standalone source adds 172 bytes gzipped. Walking from [the west entrance](../index.html#westbank) to (281.72, 768) and back in desktop Chromium and touch WebKit covered 76.75 m with a maximum step of 2.39 cm.

## The red dome above the western clearing

Follow the [shaded approach](lake-approach.md) to the [lookout](../index.html#survey/270/768/90/5/62/1.73) and look toward the [south bench](../index.html#survey/283/768/180/-19/62/1.73). The western shore tile above shows the red circular footprint. The imagery does not resolve the ribs, tile courses or bench joinery. The model retains the previous dome dimensions and sixteen ribs. Their folded profile and the short bearers beneath the slats are estimates. The two side seats leave the east–west view and walking line clear.

A continuous tiled surface meets the finial, with one shared ring between successive courses. The old ten capped cylinders and 160 rib segments used 3,840 triangles. The skin and raised seams use 1,600. Four bench supports bring the net saving to 2,192 triangles. The [geometry tests](../tests/lake-walk.test.mjs) check surface orientation, the texture seam and support beneath each slat. Desktop Chrome and compact WebKit completed the 327.29 m return walk with a maximum step of 3.60 cm in either direction.
