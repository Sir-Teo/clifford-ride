# 祈福名家幼儿园 · Mingjia Kindergarten

Climb the north steps, turn right and follow the landing around the west corner. Two bands of dark lettering mark the blue entrance bay. The school extends behind it around two open courts.

## Sources

- [Guangzhou environmental filing, PDF page 111, Figure 3](https://sthjj.gz.gov.cn/attachment/7/7759/7759625/10033382.pdf#page=111) identifies the campus and includes the southern wing. The highlight is an environmental receptor boundary. It does not locate individual walls. The [BC0104016 works](https://ghzyj.gz.gov.cn/attachment/8/8086/8086040/11035730.pdf) are across the lane to the west.
- The [school profile](https://www.shangnaxue.net/school/1174884348824965121.html?cid=104) describes 18 activity rooms, a synthetic track, outdoor sports, sand and water play and planting. Its [photograph](https://qnimage.51xuetang.com/Fn1r7CehO_eM89gtOGDyBaN6qLGL) shows three levels, white window grids, tilted lower panes, lavender frames, horizontal louvres, two name bands, a blue portal and red lanes on blue surfacing.
- A [joint admissions listing](https://www.shangnaxue.net/a/1379704677899210754) gives 鸿福东路 east of the shops. [Another directory](https://xuexiao.chahaoba.com/xuexiao_details/117977) gives 育儿路1号. The model uses only the school name.

## How the estimate works

The original 70 × 38 m rectangle covered the courtyard. Four outlines now follow the roofs visible in Esri World Imagery at zoom 19. The local axes turn 21.3° clockwise from east and south around game coordinates (960, −572). Allow several metres of uncertainty in the wall positions, especially under overhangs. No imagery is included.

| Roof | Model | Evidence and assumptions |
| --- | --- | --- |
| North | Three levels | The west return carries the photographed entrance. The north face has teaching windows. |
| East | Two levels | A pale stepped return overlooks a green surface. Its height is estimated. |
| Central | One level | A continuous reddish strip separates two courts. Its enclosure and use are uncertain. |
| South | Two above the court | A lower row faces downhill. The stepped outline follows the cut corner and projecting ends. Heights are estimates. |

The radial feature is interpreted as an open shade and the pale lobed area as decorative paving. The precise play equipment, track location, trees, boundary railings and entrance stairs are inferred. Terraces accommodate the hill without changing road or ground elevations. The approach meets the west pavement. The original record stays in the source array.

Run `node --test tests/mingjia.test.mjs` to check the source guard, roof and road clearances, entry detail and ground contact.

## Road to entrance on mobile

Compare [the north approach](../index.html#survey/954/-630/201/6/68/2.6) and [the view around the west corner](../index.html#survey/931.45/-608.89/171/19/75/1.7) to the school photograph above. The projecting blue bay, white mullions, pair of dark name bands, lavender spandrels, clipped beds and the red track behind the main wing now appear in both graphics profiles. The compact renderer replaces the four plain shells while retaining their map outlines. [The browser walk](../tests/estate-east.cjs) crosses the apron from the west, climbs the 21 visible steps to the 47.2 m game landing and walks back down. The riser count, planting, exact glazing and route from the street are inferred. The profile photo establishes the entrance treatment. The Clifford School films cover another site.

## Locating the entrance on the west return

The [4 November 2019 north approach](https://mapsv0.bdimg.com/?qt=pdata&pos=1_0&z=4&sid=09004800121911041015341998V&from=PC), [adjoining panel](https://mapsv0.bdimg.com/?qt=pdata&pos=1_7&z=4&sid=09004800121911041015341998V&from=PC) and [next camera east](https://mapsv0.bdimg.com/?qt=pdata&pos=1_7&z=4&sid=09004800121911041015353248V&from=PC) show classroom glazing and vertical blue panels where the game originally placed the portal. The camera positions are about (951, −630) and (961, −626) using the [local Baidu conversion](estate-north-gaps.md).

Look back along the western side from the [junction at (921, −642)](https://mapsv0.bdimg.com/?qt=pdata&pos=1_7&z=4&sid=09004800121911041015303088V&from=PC) and [10 m farther east](https://mapsv0.bdimg.com/?qt=pdata&pos=1_7&z=4&sid=09004800121911041015316838V&from=PC). Together these 4 November 2019 images show the white band below the nearer blue bay, its upper emblem, the narrow inset windows to its left and a shorter classroom group to the right. These match the profile photograph. The broad blue band, tilted panes and grey receptacle follow that photograph. The door pulls and dimensions are estimates. The model places that bay on the west face of the northern building, with its lower sign near (931.2, −602.0). A second blue bay farther south is visible, but its lettering is indistinct. The school directories and [map footprint](https://mapcarta.com/zh/W607779518) give no independent door coordinates. The exact offset, the connection to the north steps and access permissions remain uncertain. The game keeps a continuous level landing between the stairs and the closed doors.

[Face the southern wing](../index.html#survey/925.71/-513.64/21/22/65/1.7). The 3 May 2017 [western view](https://mapsv0.bdimg.com/?qt=pdata&pos=1_3&z=4&sid=09004800011705030912102349B&from=PC), [next view](https://mapsv0.bdimg.com/?qt=pdata&pos=1_3&z=4&sid=09004800011705030912126779B&from=PC) and [continuation](https://mapsv0.bdimg.com/?qt=pdata&pos=1_4&z=4&sid=09004800011705030912102349B&from=PC) show projecting indigo surrounds, narrow paired windows, pale blue infill and two horizontal louvre bands. The lower row is partly hidden by trees. The game fits it below the play court level, retaining the roof height. The bay spacing, ground floor and level difference are inferred. The parked cars and paving in the 2017 view do not establish a present-day public road here.

Run `node tests/mingjia-walk.cjs` with Playwright and a local source server in `RIDE_URL`. Use `SOUTH=1 node tests/mingjia-walk.cjs` for the separate view from the lower verge. In full Chromium and touch WebKit the apron, stairs and west return covered 146 m out and back, reaching the 47.2 m landing with maximum 13.11 cm height change per tick. The lower verge circuit covered 12.92 m. Omitting buried post caps and hidden tread faces reduced the campus estimate from 18,921 to 18,467 triangles in the west entrance pass, before the southwest mural.

The south camera is on a short unpaved verge beyond the modeled classrooms. The first placement audit rejected this viewpoint because the verge lacks both a raised slab and a road centreline. The game now recognises just the strip checked on foot. The collision, water and deck checks remain active. The southern test clicks or taps **Walk**, verifies that the player stays within 1 cm of the viewpoint, then walks the 12.92 m return route. It does not establish access to the grounds.

## The fish wall above the bend

The [3 May 2017 image](https://mapsv0.bdimg.com/?qt=pdata&pos=1_4&z=4&sid=09004800011705030912007269B&from=PC) shows a dark fish with a pale face, bubbles and broad blue arcs. It occupies the angled wall immediately left of the first blue classroom surround. The game uses that relationship to locate the painting on the southwest bevel. The outline, scale and lower part behind the trees are estimates. Its condition today is unknown.

Look uphill from the grass near (901, −537) at a heading of 21°. The game's trees partially obscure the wall from the pavement. The artwork shares the wall material and replaces a generic glazed bay. The campus geometry estimate fell to 18,447 triangles including the mural. The mesh test checks that the bevel carries paint and no panes.
