# The two D区 streets east of 福临路

Ride into [福华十七街](../index.html#survey/857.7/-4.42/90/9/67/1.73) or [福华十八街](../index.html#survey/857.9/36.4/90/6/65/1.85). Look up at [the arches on 十八街](../index.html#survey/885/35/180/17/67/1.9), or inspect [one section in the building viewer](../dqu.html#1399).

## What the photographs show

The Baidu street panoramas date from **2 May 2017**. The links open at the cameras used to compare the two streets. The street plates omit 福华. Traffic signs and parking here represent those historical views. They do not establish current traffic rules.

| Location | Visible evidence |
| --- | --- |
| [第十七街 entrance](https://map.baidu.com/@12617470.61,2611355.51,19z#panoid=09004800121705021644112649B&panotype=street) looking east | Green D neighbourhood plate, blue straight-ahead arrow, 20 sign, dark transverse strip with yellow markings and angled cars on the north side. |
| [第十七街 by the first row](https://map.baidu.com/@12617488.63,2611354.12,19z#panoid=09004800121705021644152809B&panotype=street) and [the view from 福临路](https://map.baidu.com/@12617468.2,2611343.62,19z#panoid=09004800121705021724170719B&panotype=street) | Curved sills beneath the arched openings, dark frames and grilles, tile over the entry, drying terraces and a low end wall. |
| [Approach to 第十八街](https://map.baidu.com/@12617468.22,2611308.03,19z#panoid=09004800121705021724113679B&panotype=street) and [reverse angle](https://map.baidu.com/@12617477.59,2611312.84,19z#panoid=09004800121705021706398219B&panotype=street) | Green plate, red no-entry disc facing 福临路 and another striped hump. |
| [第十八街 west](https://map.baidu.com/@12617486.11,2611313.77,19z#panoid=09004800121705021706377909B&panotype=street) and [next camera east](https://map.baidu.com/@12617496.19,2611313.74,19z#panoid=09004800121705021706357559B&panotype=street) | Three visible levels, with paired arches over the ground floor and recessed terraces above. Small central gables, clipped hedges, iron garden railings and angled parking on the south side. |
| [Beyond 福宁路](https://map.baidu.com/#panoid=09004800121705021705143289B&panotype=street) and [farther east](https://map.baidu.com/#panoid=09004800121705021705013419B&panotype=street) | Mixed kerbside parking and taller façades. The [four-storey district model](dqu-evidence.md) still applies here. |

## Where the estimates begin

The [site selection](../dqu-courts.js) covers five sections on either side of each street just east of 福临路, roughly x 867–929 m. The [paired arches](../dqu-arches.js) repeat across these 20 matching footprints. Some are partly hidden by trees. The three visible storeys, end wall and roofline support an estimated 10.03 m height above the ground floor, including a 73 cm parapet. Rear openings, individual enclosures, stair vents, laundry, colours and precise dimensions are inferred. Building numbers in the viewer are map record IDs. The street images are references only.

The converted camera tracks fall about 2–5 m south of the ride centrelines. [Street furniture and paving](../dqu-street.js) follow the mapped kerbs. The [existing rubber strips](east-tables.md) stay in place. The historical signs are visual details and cycling remains possible both ways.

The model retains 15 cars at the western entrances, eight on 十七街 and seven on 十八街. It replaces a conflicting marked bay with unmarked paving and moves 21 trunks into gaps in the rows. Shrubs clear the paved shoulders. On 十八街 farther east, 18 parallel cars along the south kerb move out of the riding line. One changes position along the road to clear a hump. Another moves east to open [the approach to 1340](dqu-funing.md). The spacing, stall angles, tree wells and occupancy are estimates.

## Checks

[The tests](../tests/dqu-courts.test.mjs) sample each 5.5 m road at both edges and the centre every 25 cm against the first estate polygon. They also check the new building meshes, parked-car corners and parking slabs against the boundary, trace a path from each of the 20 entrances, and check wheel support. Both quality settings completed both streets in both directions without a steering retry with moving traffic disabled.

```sh
node --test tests/dqu-*.test.mjs tests/compact-grounds.test.mjs
SELECT='^(258|709)$' QUALITY=compact node tools/estate-rides.cjs
SELECT='^(258|709)$' QUALITY=full node tools/estate-rides.cjs
```

Map geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.

## 十八街 entrance and parking checks

The 2 May 2017 Baidu view shows a [covered bicycle](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800121705021706357559B&from=PC), [steps and pipework](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021706357559B&from=PC) and [a blue two-wheeler](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021706357559B&from=PC). The camera projects near (885,38). One reused blue bicycle represents the cluster by the south gate. Its yaw, colour and parking spot are estimates. The cloth and motor fittings are omitted. See below for the paired pipes. At #survey/885/35/182/-9/75/1.8 it costs 668 triangles and no extra calls on either profile.

[The parking check](../tests/dqu-departures.cjs) tries 100 cars on the two streets with moving traffic disabled. Each trial starts at a reachable interaction point, enters, travels at least ten metres along the street and stops on the road. The test restores the original bay between attempts. Both profiles passed. 85 took the first turn, seven needed a different angle and eight needed a short preliminary move. This tests pulling out, separately from walking to a car or exiting at the destination.

## Water fittings west of the gate

The [step and pipework tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021706357559B&from=PC) from 2 May 2017 shows two horizontal pipes with green fittings and a white loop beside the tiled post. The [adjacent tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021706357559B&from=PC) shows the planting continuing behind the blue two-wheeler. The model interprets the fittings as meters. Their dimensions, the hose shape, the 69 cm break in the hedge and the match to footprint 1399 are estimates.

[Look south from 十八街](../index.html#survey/885/39/184/-7/75/1.58). The fittings reuse the existing metal batch. Arched entries now use the same flat centre strip as the southern grilles, keeping all D区 entrances within the existing triangle budget. From (885.9, 36), a walk straight to the door at z 43.7 and back covered 15.4 m on both profiles. The largest step was 10.71 cm.

## Finding the green signs

Search for **D区第十七街**, **D区第十八街** or **D区第十九街**. The 3D start faces the corresponding plate. These positions and headings are chosen for visibility. The lamp in front of the first sign moved 2.4 m south along the same verge to clear the lettering. [Nineteenth](dqu-evidence.md) is a local plate name. The road retains 绿怡南路 in the map and directions.

C区 and D区 have distinct search results on Twentieth and Twenty-first. In [E区 and 翠湖居](equ-evidence.md) the two stretches of 翠湖二十五路 are labelled east and west in search. Road names stay unchanged when looking up the alternative 街 spelling.
