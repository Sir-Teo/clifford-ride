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
