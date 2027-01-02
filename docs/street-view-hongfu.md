# 鸿福路 against the street view

The road from the roundabout to the footbridge at 祈福食街 was compared with Baidu street view, one stop at a time. Most of the pictures were taken on 28 December 2022. Each stop was drawn from the same place, height and heading in the game, and both edges of the road were listed before anything was built. Stop IDs below are the last ten digits after `0900480012221228`.

Read [the earlier notes on the north side](road-backgrounds.md) for the 2023 bus film, [the corner kiosk](college-verges.md#the-kiosk-at-the-northern-crossing) and [the school wall](school-garage.md#the-wall-and-private-entrance-on-鸿福路).

## Fitting the cameras

The pictures state a position that is good to two or three metres. Converting it to the local plan takes one metre off x and 3.3 m off z along this road. The heading in the file is 4.2 degrees off and the horizon sits 4.7 degrees low. The camera is taken as 1.55 m above the road. Two stops needed more. 0844150726P moved by about a metre along the road. 0829521706P moved by 15 m, after the kiosk, the banyan, the signal post and two lamps had been placed by crossing bearings from four other stops.

## What was built

| x | Seen in | Built |
| --- | --- | --- |
| 50 to 92 | 0902537246P, 0844196206P, 0902583346P | Yellow bed, leaning tree, bare frangipani, electricity cabinet, white tank wall with an open beam on top, bus shelter with bench and case, hooped rail, black and yellow posts with a red and white cord, gold diamonds in the fence. South: white tiled piers with railings and lattice, a wide fig, bars between the posts, shafts and a pipe up the front of the corner houses. |
| 92 to 106 | 0902583346P, 0903010386P | Mouth of 绿怡东路 with cones, tiled bed, white pole, blue board, 20 and 30 plates, air units and the green gate on the end wall. Two islands, booth and raised arms of the 2022 barrier, with no stripes on the asphalt between them. |
| 106 to 158 | 0844150726P, 0903049446P, 0844114786P | Dense planting behind the north fence, travellers' palms, twisted trunk, clipped hedge with a yellow end, lids and patches in the lanes. Garden gate with its low white building, screens, sword plants, bicycles and brick apron with yellow hatching and two cones. South: loose hedge over a railing, buff tiled piers and the kindergarten turrets. |
| 158 to 212 | 0903104926P, 0903141806P, 0828377206P, 0903181536P | Stone planter with yellow privet, clipped globes and terminalias in flat tiers. Posts and bars on the double yellow line, the board on two feet, slip road, steel cover plate in its frame, brick lane with white bays, closed by three striped hoops. |
| 212 to 270 | 0844044196P, 0829521706P | Island with the fig, brick paving, name plate and noticeboards. East of 学院路 a brick triangle with gold hedges and signals, and the nose of the median with a clipped globe and a cone. South corner: turning lane, paved island, kiosk, banyan in the white mosaic bed, signal post, camera post, lamps, rails and clipped beds round the curved school wall. |
| 270 to 350 | 0829592526P to 0952262516P | White hooped rail on the centre line, linked blocks, forecourt beds, stone balls, portal lamps, sign boards, fronts of the food street, lane names, footbridge with its blue plate, height frame, arrow signals, steel rail and open lower level below the school wall, seats with plants, a row of bicycles against the wall. |

[hongfu-plan.js](../hongfu-plan.js) holds the widths and edges. [hongfu-street.js](../hongfu-street.js) holds the line up to 学院路, [hongfu-corner.js](../hongfu-corner.js) the corner and [hongfu-mall.js](../hongfu-mall.js) the part up to the footbridge. Kerbs, hedges, railings and barriers come from [street-edge.js](../street-edge.js) and [street-barriers.js](../street-barriers.js), which take short lists of points and work on any street. Posts and rails are instanced or merged and nothing adds a light.

The carriageway is pale, slightly warm concrete with joints, cracks and patches. Its tone was set on the full page against sunlit road in 0952234706P.

## The gate of 绿怡东路

The barrier moved between the two sets of pictures. [luyi-gate.js](../luyi-gate.js) used to draw the islands and cabin of 2017 at z −574.6. [hongfu-mouth.js](../hongfu-mouth.js) now draws them as they stood in 2022, at z −570, from 0902583346P. The entrance to 千色园, its play terrace and the signs along the road stay as they were. The arms point up so that both lanes remain open, although they are down in the picture.

## Inferred or different on purpose

* The south side was photographed against a low sun. Shapes there come from several stops, and colours are estimates.
* The school wall curves four to five metres closer to 学院路 than in the pictures, because the deck behind it stands there. The path that goes down along the wall is drawn level.
* The front of the shopping centre stays about 16 m high. The pictures suggest ten to twelve. Its upper floors and the cornice need a pass of their own.
* The linked row north of 0830549996P stands about 1.4 m nearer the kerb than in the picture. Traffic in the game keeps to the outer half of the lane and needs that space.
* The northern floodlight mast of the school field moved seven metres to 259.6, −567.6, inside the rounded corner. It keeps its place in the film view `#schoolfield`.
* The villas and towers keep the general wall colours of the estate. The pictures show cream render with stains.
* The glass lift tower at the south end of the footbridge comes from other sources. 0952262516P shows only an open stair.
* The gatehouse of 活力花园, west of x 50, has its older form. That part of the road has not been compared yet.
* The banyan roots, the spacing of the bicycles and the height of the house shafts are estimates.
* Adverts are plain colour or redrawn without numbers. The vertical red boards at the corner carry strokes, not their text.
* Parked and moving cars, pedestrians and vans in the pictures were not copied.
* The kerb on the south side had yellow stones east of x 50 in an early version. They were a misreading of the bars between the posts.

## Checks

Run `node --test tests/hongfu-*.test.mjs tests/school-*.test.mjs tests/college-verges.test.mjs tests/crossing-sites.test.mjs tests/corridors.test.mjs tests/drains.test.mjs`. They cover lane widths, junction openings, the underpass, drains, crossings, the deck edge at the corner and the morning ride.
