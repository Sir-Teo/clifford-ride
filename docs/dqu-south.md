# D区 along 福华二十街 and 福华二十一街

[View the western section](../dqu.html#S01) · [View the eastern return](../dqu.html#S16)

The game’s 300 mapped D区 records leave gaps opposite the southernmost rows. [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) shows three longer roof strips and two short returns in these gaps. Matching the street grid and neighbouring walls suggests **16 additional entrance sections**. The labels S01–S16 identify estimates in the viewer. No apartment counts, postal numbers or individual residents are assigned.

## What is visible

The [western strip](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/113883/213598) lines up with a 74.5 m row across the street. The latter consists of eight 9.3 m original outlines. The [middle strip](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/113883/213599) has a similar span opposite a row of about ten 7.45 m bays. Its short return ends at 福宁路. The [eastern strip and return](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227767/427200) are shorter, bordered by a curved service lane. Their roof texture and spacing resemble the four-storey [neighbouring homes](dqu-evidence.md). The two isolated dark squares farther west of the long strips are too ambiguous to classify and are omitted.

These are roof observations at an oblique angle. On the adjacent mapped rows, several roof edges appear roughly four metres north of ground outlines. The [placement code](../dqu-south.js) follows the mapped frontages on the same streets, with about 0.32 m northward drift per 100 m east. The model uses a little over 10 m of depth. Its western end faces the running track across a planted strip. The larger school and nursery buildings south of this line have separate footprints.

| Viewer labels | Facing road | Approximate roof span | Model X range in metres | North wall Z at west end | Depth |
| --- | --- | ---: | ---: | ---: | ---: |
| S01–S04 | 福华二十街 | 74 m | 1008.8–1083.3 | 139.7 | 10.54 |
| S05–S09 | 福华二十街 | 75 m | 1088.0–1162.5 | 139.5 | 10.54 |
| S10–S11 | 福华二十一街 | 29 m | 1132.7–1162.5 | 153.54 | 10.12 |
| S12–S14 | 福华二十街 | 44 m | 1245.8–1287.6 | 139.0 | 10.54 |
| S15–S16 | 福华二十一街 | 28 m | 1231.1–1259.7 | 153.36 | 10.54 |

Coordinates use game metres east and south of the origin. Dimensions describe the model, with the geometry rounded to decimetres. The east end stops about 2 m short of the visible roof edge to leave space for parked vehicles and service fittings. The middle return is slightly shallower to clear the short road. Street names describe facing directions. Actual entrances, internal divisions and individual heights are uncertain.

## Integration checks

The overlay appends the estimated sections to a copy after the hospital and 活力花园 additions. All 5,785 source indices stay in place. A change to the local map boundary, checked road geometry or original D区 rings, or a building or vehicle occupying a proposed site, suppresses the additions. The runtime filter removes 38 trees, five palms and 29 shrubs around the new walls. It retains lamps and parked vehicles.

The existing planner gives all 16 sections centred steps. Ten have room for a fence, and five paths reach the kerb. The other 11 stop at the entrance paving because of parking. The maximum observed grade difference across an added footprint is about 2.5 m, so the viewer adjusts its cutaway base to the terrain. The 249 previously modelled entrances keep their positions.

Use `node --test tests/dqu-*.test.mjs` to check site selection, geometry, wall and car clearance, gate placement, paths and map outlines.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The aerial references are linked for comparison. Their dates and the construction history are uncertain.
