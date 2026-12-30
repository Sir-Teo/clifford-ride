# 山泉居 · The western homes at 八街 and 九街

Ride west on [八街](../index.html#survey/-1195/257/302/13/51/2.1) and look at the first open casement above the wall on the right. On [九街](../index.html#survey/-1192.4/340/258/7/46/2.1), a stepped lattice on the white wall partly hides a [second canopy](../index.html#survey/-1202.5/350.9/325/11/53/1.91). The [uphill entrances](../index.html#survey/-1236.1/356.54/182/25/80/1.91) meet the walks at quite different heights.

## Identifying the corners

The [two hanging street signs and the camera sequence](shan-west.md) locate the homes. The model uses source records **5452–5455 and 5458–5461** along 八街 and **5464–5465 and 5468–5469** along 九街. These are model identifiers. No flat numbers were assigned.

| Evidence from 3 May 2017 | Visible details and fit |
| --- | --- |
| [Recessed service bay](https://map.baidu.com/@12615231.14,2611106.14,19z#panoid=09004800011705031034232959B&panotype=street&heading=275&pitch=0) and [the next view along 八街](https://map.baidu.com/@12615232,2611096.33,19z#panoid=09004800011705031034252789B&panotype=street&heading=283&pitch=7) | Beyond the cabinet and white wall of 5455, an outward-opening white casement stands above green glass. Fine bars cross the opening. A low blue awning extends past the adjacent balcony. |
| [Opposite corner at 八街](https://map.baidu.com/@12615232.88,2611081.99,19z#panoid=09004800011705031034279529B&panotype=street&heading=238&pitch=3) | The house on the south side has a screened enclosure at the end of the wall. Small pots sit past the screen. The top of the tiled return at 5461 carries two in the model. |
| [Looking across 九街](https://map.baidu.com/@12615231.19,2610996.65,19z#panoid=09004800011705031034449109B&panotype=street&heading=281&pitch=1) and [facing into the walk](https://map.baidu.com/@12615232.05,2610988.56,19z#panoid=09004800011705031034468229B&panotype=street&heading=287&pitch=0) | The white diamond lattice above the wall at 5465 drops one step as it approaches the lantern. A pale rectangular frame spans the patio. The second angle reveals a darker reddish canopy and fine upright rails farther into the garden. |

Esri's [western slope](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227768/427164), [next row](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227769/427165) and [southernmost blocks](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227770/427165) show the roof groups. Trees obscure much of the ground. [Fang’s end view](https://imgwcs2.soufunimg.com/viewimage/house/2020_01/13/2e3b647f-a675-49a8-920e-8470064c484d/1400x1050.jpg?t=1) and [paired rooflines](https://imgwcs2.soufunimg.com/viewimage/house/2020_01/13/419fe679-127a-4b30-af4f-b37070a34e13/1400x1050.jpg?t=1) support six tiers of curved bedrooms and an upper level around the central terrace.

## What remains estimated

The [stepped roof treatment at 五街 and 七街](shan-fronts.md) continues along these twelve homes. Seven glazed and five open terraces follow the existing full models. This distribution, the upper window fittings, the precise sizes and construction of both canopies, the rails, planting and all but the directly observed open sash are estimates. The assignment of private gardens to particular flats remains uncertain. The [new casements](../shan-casements.js) attach to the outermost pane on each renderer's version of the curved corner. The [compact side walls](../shan-west-homes.js) alongside the stepped roofs now stop above the sixth slab, including those at 5442 and 5451.

The private terraces have solid foundations down to the slope. Ten shrubs moved to the downhill edges. The public walks, road heights, vehicles, roof table and map are unchanged. In both profiles the twelve entrances and both paths each passed in both directions at 0.65 m to the right with parked cars present and traffic paused. All 56 rides completed without a second attempt.

[Front tests](../tests/shan-fronts.test.mjs) check the building geometry against both 祈福新邨 and 山泉居 polygons, the 136 garden wall segments and six patio edges added here, and the roof and entrance fits. [End tests](../tests/shan-west.test.mjs) also check the parapets, supports, lattice, shrub positions, grilles and paths. Both modes use the current texture sheets.

## The walk around the stair rail

The [first angle](https://mapsv0.bdimg.com/?qt=pdata&pos=1_7&z=4&sid=09004800011705031034449109B&from=PC) and [adjacent frame](https://mapsv0.bdimg.com/?qt=pdata&pos=1_7&z=4&sid=09004800011705031034468229B&from=PC) show the tree cover, terrace and wall near the hanging 九街 sign. The patch of open grass north of the scooter row and the exact heights behind it are inferred.

From the second canopy view, walk west across the grass, south through the opening between the scooters and the stair, then turn onto the approach from 九街. A direct move from the side previously crossed the metal rail and jumped 59.8 cm in one tick. The game now uses the two ends of each run of stepped flights to block side entry. Together [the two renderer paths](../yue-site.js) use 58 collision edges across nine 山泉居 and twenty 月明轩 entrances. The route up the middle remains open.

The [stair tests](../tests/shan-approach.test.mjs) compare each flight and centre line to the handrails. The [browser check](../tests/lawn-walk.cjs) verifies the old crossing is blocked and walks up and down the stair. Chromium and touch WebKit covered 40.40 m, climbing onto a surface 59 cm above the lawn. The largest change per tick was 13.21 cm.
