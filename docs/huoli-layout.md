# 活力花园二期 · Eastern strip

The [map export](../data/world.json) has 12 eighteen-storey towers in 活力花园. The separate second-phase boundary at zone 37 runs down the east side of that group toward 鸿福路. It had no building records. Two blue surfaces between the original towers are already represented by area records 178 and 179. The new model leaves both in place.

## Evidence and estimates

An inspection of Esri World Imagery at zoom 17 around 22.971° N, 113.325° E shows two similar, deeply indented residential roofs along the divided road and a gap with planting between them. A smaller L-shaped roof lies farther north, beyond the phase boundary. The image is oblique. Roof offsets and the footprint centres are estimates. No imagery ships with the game or is downloaded by the overview tool.

Two apartment listings explicitly identify 活力花园二期 and give **33 floors**. The [77.12 m² apartment](https://guangzhou.anjuke.com/sale/fanyu/b43-o2-y4-z1-dt1-fl2/) and the [91.8 m² apartment](https://guangzhou.anjuke.com/sale/fanyu/l2-fl3-fv1/) appear on dynamic results pages and may rotate out. They support an estimated height for this phase. They do not identify which of the two towers each listing belongs to. The model uses 33 floors for both. The smaller northern volume has an estimated five floors. Its use and association with the residential complex are uncertain.

[huoli-layout.js](../huoli-layout.js) appends three unnamed records while preserving original indices. The two residential centres are at (184, −727) and (184, −637) metres. The north volume extends from (186, −825) to (214, −781). Revisions to the zone boundary or an overlapping building in a future export cause the overlay to skip the site. Only vegetation close to the new buildings is removed.

## Repeating the check

Run `node --test tests/huoli-layout.test.mjs` and `python3 tools/layout_overview.py detail.png --tiles 17 106795 56938 3 4`. The plan shows the model at the same scale with its origin in the upper left. Its inputs are the game export, the runtime geometry helpers, Node and Pillow. Map geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
