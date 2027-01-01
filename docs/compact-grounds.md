# Grounds and entrances in the compact ride

The lighter scene now uses the same plans as the detailed ride for the sites below. The [ground builders](../compact-grounds.js) replace 330 closed shells with fitted models. Only the physical walls block a rider. Roofs still contribute to reflections and map queries. The matching step uses the export's centimetre rounding.

| Part of the estate | Details visible on approach |
| --- | --- |
| 福华七街 and 福宁路 | [Cultural Club courts](culture-club.md), nets, lamps, two halls, [Yuxian School and the nursery](yuxian-evidence.md) |
| 晋福路 and the western schools | [West service buildings and the two basins](west-fronts.md), the [Estates School](estates-school.md) gate, [Yuxiu](yuxiu-evidence.md) southern portal and [Yuzheng](yuzheng-evidence.md) terraces and both wings of 祈福护老公寓 |
| Western slopes | The [Hillside Club shops](crescent-club.md), [Breeze pools](breeze-evidence.md), [山泉居 bridge](shanquan-evidence.md), [月明轩](yueming-evidence.md) and [海晴居](haiqing-evidence.md) gardens |
| 康怡雅园 | [Gate piers, paired driveways, palms, three shell groups and the ring planting](kangyi-villas-evidence.md) |
| South shore | [Fire station](fire-station.md), [湖景一街 apartments](kangyi-infill.md), [晓峰园 approaches](xiaofeng.md) and [kindergarten play yard](lakeside-kindergarten.md) |
| Eastern shore | [Seven residential rows, curved atrium, pool clubhouse and the connecting walks](shore-evidence.md#street-level-details-in-both-profiles) |
| 祈福医院 | [Hospital towers, portals, fountain, water terraces and roof garden](hospital.md) |
| Northern housing | [名都 portals and courtyard](mingdu-evidence.md), [活力花园](huoli-layout.md) gates and water garden |

The station, school, park and garden references are of different dates. [Kornville's photographed street](https://img7.jiwu.com/xiaoqupic/20/0183/183526_m.jpg) informed the iron gates, globe lamps and hedge placement. The compact version models the split hipped roofs and terraced rooms of 222 Kornville homes and paired balconies and entrances at four 康怡三街 buildings. It also uses reduced sign and court textures, simplified cylinders and solid tints for some brick and glazing. Gate ornament and individual garden planting are estimates.

Run `node --test tests/compact-grounds.test.mjs` to check that the assemblies match the exported footprints and submit finite vertices. [Street review](street-review.md) covers approaches and viewing directions.

## Skylight on plain walls

Plain walls and roofs in compact mode use a cheaper material that does not read the sky probe. In shade they turned slate blue, mauve or navy beside neighbours that do. [Six colours](../compact-skylight.js) now stand in for the probe, one for each way a face can point, blended by the surface normal. They were measured from the probe in the morning, at sunset and at night, dry and in rain. The colour from below is an estimate for pale paving. There is no texture and no extra pass.

The compact sun shadow covers 136 m with 1,024 texels. Level ground used to shade itself in long streaks from the camera. The offset along the surface now follows the texel on the small maps, and the sharper map in full mode is unchanged.
