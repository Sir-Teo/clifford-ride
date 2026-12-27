# 祈福医院 · Clifford Hospital

[Look across the junction](https://teozeng.dev/clifford-ride/#hospitalgate) · [Ride the north drive](https://teozeng.dev/clifford-ride/#hospital) · [Compare the forecourts](https://teozeng.dev/clifford-ride/layout.html#hospital) · [South entrances and roof garden](hospital-court.md) · [Service lane and avenue](hospital-avenue.md)

The 197-metre ride heads east. Look right for the curved glass entrance of 一号楼, then the vertical gold lettering on the older tower. The bike stops opposite the fountain at 二号楼. Take over to pass either side of the stone basin and cross the inner drive to the steps. At night the edges of the basin and the stairs light up.

## What the plans establish

The [hospital’s 2024 guide](https://www.clifford-hospital.org/news/index_13197.html) and [visitor map](https://www.clifford-hospital.org/vancheerfile/Images/2024/7/20240729114128103.jpg) place No. 1 west of No. 2 and No. 3 to the southwest. The map distinguishes the north and south doors. It gives no dimensions for the fountains, steps or canopies.

The [2017 environmental report](https://gdee.gd.gov.cn/attachment/0/359/359231/2953868.pdf#page=7) and [scaled plan on the next page](https://gdee.gd.gov.cn/attachment/0/359/359231/2953868.pdf#page=8) give the structural heights and floor counts. The [footprint review](qifu-references.md#four-parts-of-the-hospital) matches these to four OpenStreetMap records. The game keeps the original export and applies the [height corrections](../architecture.js) when the outlines match.

| Part of the campus | Evidence and model |
|---|---|
| No. 1, records 920 and 921 | The tower rises 19 floors to 78 m. Its curved front and wings rise four floors to 20 m. The arched windows follow the short straight segments of the mapped frontage. |
| No. 2, record 919 | The tower rises 25 floors to about 100 m. The model uses 99.9 m and fills the inside of the U-shaped outline to the sixth floor. The decorative cap projects above that height. |
| Southwest block, record 918 | The model uses five floors and a narrower four-floor strip on the east. The width of the strip is estimated. The older plan labels a dining building here. The later visitor map marks No. 3 in this area. |

## What the photographs add

**No. 1.** The [hospital’s two-tower view](https://www.clifford-hospital.org/vancheerfile/images/2022/7/2022070100089599.jpg) shows the pale arches, blue-green glazing and stepped roofline. The [west entrance notes](hospital-west.md) explain how the canopy spans the curved drive. The [overhead view](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227754/427177) suggests a broad, curved feature in front of the entrance. The game interprets it as two shallow basins, leaving the middle path open. Their precise outlines and water levels remain uncertain.

**No. 2.** The [hospital gallery](https://www.clifford-hospital.org/about/hospital_p2.html) includes a [night approach](https://www.clifford-hospital.org/vancheerfile/images/2022/6/20220629230512112.jpg) showing two spilling bowls above a four-lobed basin, warm lights, planted walls, handrails and a flat canopy below the arch. The darker lettering and turquoise emblem are on the tall portal. The [daytime view](https://www.clifford-hospital.org/vancheerfile/images/2022/6/20220629230633864.jpg) gives another angle on the façade.

The [forecourt model](../hospital-courts.js) places the fountain near (−241.6, −758.6) in game metres using the [overhead image](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227754/427179). Its longest span is about 8.2 m before adding the stone rim. The [portal](../hospital-east.js) follows the existing wall, centred at (−242.35, −724.65). That small east–west offset lies within the uncertainty of the image registration. The model uses eight steps to bridge the terrain and entrance level. The stair count, canopy depth, window divisions and light spacing are visual estimates.

## 钟屏岔道 approach

The [hospital’s daytime photo](https://www.clifford-hospital.org/vancheerfile/images/2022/6/20220629230633864.jpg) shows a flared silver structure beside a dark stone wall with bilingual lettering. [Overhead imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227753/427180) shows two circular crowns on opposite sides of the entrance road. The larger one stands on the hospital side. The [junction model](../hospital-junction.js) estimates the sign position from the diagonal line on the [adjacent tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227752/427179). The [wide view](https://www.clifford-hospital.org/vancheerfile/images/2022/6/20220628235722242.jpg) shows a pattern of silver diagonals between the supports. The model opens up the lower frame, runs crossing braces up to the underside of the flare, and folds the upper ring back over the lights. The larger crown reaches about 13.3 m above the grass. This height fits the daytime photograph and is an estimate. The number of ribs, lighting and matching profile across the road remain uncertain.

The January 2021 Baidu views [from the zebra](https://map.baidu.com/@12616334,2612302,19z#panoid=09004800122101261328253305A&panotype=street&heading=124&pitch=0&l=19&tn=B_NORMAL_MAP) and [from the bend](https://map.baidu.com/@12616352,2612284,19z#panoid=09004800122101261328286985A&panotype=street&heading=130&pitch=0&l=19&tn=B_NORMAL_MAP) confirm openings between the ribs below the circular rim. The lettering follows the hospital photograph. Compact mode retains both crowns, planting, lettering and the modelled hospital entrances.

## Compact hospital and lighting

[Compact construction](../hospital-compact.js) checks all six assembled roof outlines before replacing the simplified shells. It retains the curved drop-off, the two water terraces, the cascade, the arched entrances, the south canopy, the lower hall and the roof garden. A small sheet of paired ward windows supplies the side and rear elevations. The curtain positions, individual lit rooms and window spacing are estimates. Compact mode uses less detailed paving, round sections and lettering.

[Entrance lighting](../hospital-lighting.js) follows the bright cornices and warm pools of light on the stone piers in the [night photograph](https://www.clifford-hospital.org/vancheerfile/images/2022/6/20220629230512112.jpg). The fixed lighting pattern is an approximation that fades with the game clock. Both entrances use it. The model continues the stone path between the western pools as far as the curved drive beneath the canopy. The path width and its two gold bands are inferred from the adjoining pavement.

[View the junction in landscape](https://teozeng.dev/clifford-ride/#hospitalgate) to compare the silver flare, emblem, lettering and tower roofs. The [projection check](../tests/hospital.test.mjs) places these landmarks within 15 pixels of their approximate positions in the hospital’s 404 × 256 photo. It also checks road clearance under the flare and the height of the planting beside the sign. The photograph shows a strip of flowers, a dark wall with the English name on its face and separate Chinese lettering above the cap. The slab joints, fixings, flower colours and height of the camera are interpretations.

[The red crossing](hospital-crossing.md) connects the pavement beside the inscription to the island on the other side of the slip road.

## What remains open

The [hospital’s garden description](https://clifford-hospital.org/about/service.html) and the visitor guide identify elevated gardens on levels 6 and 8. [Opening coverage](https://meeting.dxy.cn/specials/qfyszrlf/tag/express) mentions four corridors between the two main buildings. The sources leave the exact paths and levels of those links unresolved. The reconstruction leaves the drive between the wings open. It concentrates on the two north approaches, with simpler treatment of the rear elevations. The rooftop garden layouts remain unverified.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. The comparison shows two versions of the game, with no aerial photographs embedded.

## At the fountain

At the end of [the north drive](../index.html#hospital), compare the view at dusk with the [hospital’s photograph of the No. 2 entrance](https://www.clifford-hospital.org/vancheerfile/images/2022/6/20220629230512112.jpg). The photograph looks obliquely past the fountain. The guided ride stops near its axis. The two stone dishes are visible through the falling water, with warm highlights in the pool. A clipped hedge follows a curved stone wall to one side of the path.

The [forecourt model](../hospital-courts.js) varies the spread of each sheet of water around the lip and traces the splash where it lands. The bevelled stone rim follows the four lobes. Light across the water, stone and approach fades with the game clock. The positions of the lamps, water flow, shape of the rim and matching planted wall on the far side are visual estimates. The drive, crossing and basin collision outline retain their existing positions.

Run `node --test tests/hospital.test.mjs` for the coping joints, splash radii and clearance beside the planted walls.

### Looking southwest across the pool

The [hospital’s 404 × 256 photograph](https://www.clifford-hospital.org/vancheerfile/images/2022/6/20220629230512112.jpg) shows the emblem to the left of the fountain stem and the older tower on the right. To compare from a similar angle, stand at (−237, −765.7), 1.61 m above terrain. Look southwest at bearing 209°, tilt up 13° and use a vertical field of view of 64°. The [projection test](../tests/hospital.test.mjs) checks the emblem, canopy edge, stem and finial against the photograph. The camera position is estimated. The older tower rises higher in this view than in the photograph.

* **Paving and water.** Dark squares punctuate the light paving, and a darker curved band follows the pool. The [paving model](../hospital-courts.js) draws the border from the basin outline and keeps it inside both ribbed guides. The narrow stem flares out below the lower bowl. The model gives the stem shallow flutes and the bowls stepped lips. Their precise profiles, the pattern of gaps in the falling water and the paving module are interpretations. Compact mode uses a finer paving texture on this rectangle alone.
* **Windows and steps.** In the photograph the lights continue into the arched window heads on both sides of the entrance. The [arched panes](../hospital-east.js) use the lobby material and carry the mullions up from the rectangular panes. Small light sources edge the planters. Under the canopy, recessed lights sit between the long strips above the railings and the brass door header. The fixture counts, frame sections and materials are estimates. The bright lines farther out in the photograph may be another set of steps. The existing mapped crossing stays level where it passes the fountain.
* **The curved entrance.** The [two-tower photograph](https://www.clifford-hospital.org/vancheerfile/images/2022/7/2022070100089599.jpg) shows blue-green glass at No. 1. The [lighting model](../hospital-lighting.js) keeps both high windows cool after sunset. The lower doors at No. 1 share a continuous view into the lobby across the shallow bend. Their warm light and the layout behind both sets of doors are inferred from the No. 2 approach.

Run `node --test tests/hospital*.test.mjs` for both entrances, the north drive and the fountain. The reference images remain external.
