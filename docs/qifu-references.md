# Building heights at Clifford Hospital and 祈福名望天下

## Four parts of the hospital

The strongest source for the hospital is a **November 2017 environmental impact report** for 广东祈福医院, ref. HS0101-2017-18010. [Printed page 2](https://gdee.gd.gov.cn/attachment/0/359/359231/2953868.pdf#page=7) gives a total of 25 floors for the Phase II outpatient and inpatient building, including a six-floor podium. The [site plan on printed page 3](https://gdee.gd.gov.cn/attachment/0/359/359231/2953868.pdf#page=8) gives individual floor counts and height labels for both phases. The figure caption reads 图1-1 even though the preceding paragraph calls it 图1-2. Use the page with the 30 m scale and the curved Phase I building.

The plan has north at the top. In [the game export](../data/world.json) east is positive X and south is positive Z. Start with the two named buildings. The curved 一号楼 is northwest of the U-shaped 二号楼. The two unnamed records match the adjoining curved tower and the southwest canteen by shape, size and position. See the [footprint table](footprint-sources.json) for versions, alignment and trimming.

| Export index | OSM way | Part of the campus | Original export floors | Plan floors | Approximate plan height |
| --- | --- | --- | ---: | --- | ---: |
| 918 | [1427826579](https://www.openstreetmap.org/way/1427826579/history) | Southwest rectangle, 祈福医院餐厅（一期） | 8 | 5 with a lower 4-floor strip on the east | 24–25 m |
| 919 | [1427826588](https://www.openstreetmap.org/way/1427826588/history) | Eastern U, 二号楼 | 19 | 25 on the U, 6 inside it | about 100 m |
| 920 | [1427826589](https://www.openstreetmap.org/way/1427826589/history) | Taller rear section of the curved Phase I building | 18 | 19 | 78 m |
| 921 | [1427826590](https://www.openstreetmap.org/way/1427826590/history) | Low curved frontage and wings of 一号楼 | 4 | 4 | 20 m |

These are readings of a small raster drawing in a published project report. The eastern tower label appears to read 99.9 m. A red line crosses the text, and a wall obscures the last digit of the canteen height. Treat the heights as approximate design references. The plan gives no precise elevation datum for modelling roof trim or exact floor-to-floor spacing. The four original floor values come from manual rules in [layout.py](../tools/layout.py). None of the four ways has a level tag in the pinned snapshot.

A [2017 report hosted by the hospital](https://www.clifford-hospital.org/news/media_4135.html) places Phase II southeast of Phase I and distinguishes 25 above-ground floors from three basements. A [contemporary visit](https://www.familydoctor.cn/yyzx/a/201711/2437894.html) explicitly identifies Phase II as Building 2. Both accounts cover the same opening. A later [municipal care directory](https://www.by.gov.cn/zwgk/zdlyxxgkzl/mzxxgkzl/yljgjbxx/content/mpost_8740596.html) uses a north tower address numbered 26. The reason for that numbering is unclear. For the exterior use the explicit storey count from the project report.

The [February 2023 Guangzhou Daily photograph](https://huacheng.gz-cmc.com/pages/2023/02/23/34b8e758d33b4f828079d26e4ec81e72.html) shows both buildings from the front. Building 2 is at left. Look for the stepped red roof edges, vertical white piers, dark window grids, tall arches at the base and the blue cross between the Chinese characters on the high sign. Compare the [hospital’s own illustration](https://www.clifford-hospital.org/vancheerfile/images/2022/7/20220703200944502.jpg) for lettering. The illustration is stylized, so counting window rows there gives a weaker estimate than the plan.

## Five towers behind the hotel

In June 2020 [羊城晚报](https://ep.ycwb.com/epaper/ycwb/html/2020-06/19/content_15_279864.htm) reported five 54-storey residential towers under construction behind the club and hotel. This matches estate zone 35, 祈福·名望天下. Records 103–106 are 1座 through 4座 in a line running south-southwest, followed by 5座 at index 924 to the west. All five have 54 levels in the source snapshot. The same article gives a **25–33** floor range for neighbouring 祈福缤纷汇. There is no block schedule in that article to resolve the individual heights there.

[December 2020 coverage](https://www.sohu.com/a/439338957_120047375) identifies **179 m** as the advertised residential landmark height for 祈福名望天下. [Promotional material on Sina](https://news.sina.cn/2020-12-25/detail-iiznezxs8922527.d.html?vt=4) describes prominent vertical lines, a varied roof profile and double low-emissivity glazing. These are design cues. The reports leave the height datum, individual crown dimensions and the treatment of each roof unresolved. The project figure alone cannot establish five identical measured heights.

Only source links and interpretations are provided here. No site drawings or photographs are bundled. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.

## How the game uses the evidence

[architecture.js](../architecture.js) checks the names, styles and every exterior coordinate of the four original campus records before applying the plan. A changed source outline disables the campus adjustment until it can be reviewed. The source file still holds 5,785 records. The runtime adds two parts to those records, one for the six-storey infill and one for the lower east side of the canteen. It replaces four metro records separately. The original [floor review](floor-review.md) still describes the exported file.

The infill uses the four inner corners of the U. Its roof edge meets the tower's sixth-floor belt. The canteen step takes the eastern 17% of the footprint. The canteen model uses 24.5 m for the main volume and 19.8 m for the lower side. Both pairs share a base elevation. The game omits 38 scenery positions in the infill, includes the new walls in collision detection and uses the adjusted outlines on the ride chart. The sloping terrain is an estimate. The drawing supports the principal volumes, while the exact floor spacing, parapets and trim remain interpretations.

[landmarks.js](../landmarks.js) builds the north elevation of Building 2 with dark window bands, white piers, two tiers of tall arches and a glazed entrance. The stepped sign includes the English and Chinese names and a blue cross. The central red cap projects about 1.3 m above the nominal roof edge. The heights in the table exclude that decorative projection. The window divisions, lettering and depth of the entrance were estimated visually. The side and rear elevations use the general hospital material.

The five 名望天下 models retain the original 54 floors and 3.1 m floor spacing. A stepped roof screen rises another 11.6 m from the top slab, bringing the model to 179 m. White fins project from the façades at alternate bays. The actual arrangement of roof equipment and the differences between the five towers remain unknown. This adjustment is limited to the named 54-floor towers in that zone.

## Checking the models

Run the tests from the repository root. The browser check needs Playwright, Chromium and a local game server. Set `CHROMIUM_PATH` if using a system browser. An optional directory after `tests/buildings.cjs` receives three images from the isolated scene.

```sh
node --test tests/architecture.test.mjs tests/terrace-doors.test.mjs tests/fittings.test.mjs
node tests/buildings.cjs
```

The browser check inspects actual wall UV coordinates and the height of the sign and roof geometry. It renders the hospital, a terrace and a night view of the lakeside towers. In the game, choose **Clifford Hospital** to explore the campus, **Mall and towers** for the skyline and **Lakeside towers** at night to compare windows across floors.
