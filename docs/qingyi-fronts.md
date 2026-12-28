# 青怡六街 · apartments beside the east gate

Six five-storey blocks face the mapped eastern arm of 青怡六街, road 78. All six source polygons and scene roofs lie within the first 祈福新邨 boundary in the [estate export](../data/world.json). The buildings retain their original positions and heights. Their street and block numbers come from the [footprint records](footprint-sources.md), with the [same address checks](qingyi-lanes.md) used for the rest of 青怡居.

| Side of street | From the gate towards the circle | Source index | Scene roof |
| --- | --- | --- | --- |
| South | 六街1栋 | 372 | 366 |
| North | 六街2栋 | 409 | 403 |
| South | 六街3栋 | 370 | 364 |
| North | 六街6栋 | 419 | 413 |
| South | 六街5栋 | 371 | 365 |
| North | 六街8栋 | 420 | 414 |

These numbers are the labels on the original polygons. The model matches the footprint and address instead of relying on the order of the scene roof list.

## What the photographs show

The [May 2017 Baidu panorama at the gate](https://map.baidu.com/@12616361.75,2611618.13,19z#panoid=09004800011705030947092289B&panotype=street&heading=289&pitch=5&l=19&tn=B_NORMAL_MAP) looks in from 祈福大道, near game position (−158.46, −243.41). In the [upper west-facing image](https://mapsv0.bdimg.com/?qt=pdata&pos=1_0&z=4&sid=09004800011705030947092289B&from=PC), the pale block on the right has a stepped cornice and paired curved balconies with dark rails. Its position fits the north end block. Trees hide the ground floor. The view gives no readable apartment number.

[Fang’s 青怡居 exterior photo 5](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/25/b961d413-f3f2-46f9-a73b-2f056949ac66/1400x1050.jpg?t=1) gives a much closer view of the same architectural style. It shows entrance 19 elsewhere in the neighbourhood. Look for four rows of bowed balconies above the gardens, horizontal divisions and projecting vents in the stair glazing, wall-mounted condensers, black rails with gold ornaments, and a square canopy with lanterns. The image path carries a November 2019 date. The [wider evidence review](qinglu-evidence.md) records other variations.

## What is inferred

The gate view supports the curved balcony profile. The detailed entrance design comes from the neighbourhood example. The exact distribution of grilles, planters, outdoor units, laundry, vents, door hardware and rail ornament is estimated. The model uses a 3.1 m floor interval and 1 m parapet. The compact version keeps the same six doorway positions, five levels, window recesses, garden railings and short paved approaches. A small shared sheet holds the six blue plates. The lamps and ceiling lights use a warm colour at night.

The six approaches meet the edge of road 78. They use the full model’s path logic without duplicating the nine private passages in compact mode. The façade code leaves the gate, traffic lanes and vehicle positions unchanged.

## Checks

Run `node --test tests/qing*.test.mjs tests/compact-grounds.test.mjs`. The tests match all six footprints, count the balcony and stair details, check both versions of the approach against parked cars and verify that a changed floor count leaves the compact shell intact.

Compare the [gate-side view of 2栋](https://teozeng.dev/clifford-ride/#survey/-202.4/-257.5/0/20/66/1.65) with the [opposite entrance at 1栋](https://teozeng.dev/clifford-ride/#survey/-202.6/-240/180/15/66/1.57). Both quality settings were checked at street height, including a night pass on 1栋.
