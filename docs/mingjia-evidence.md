# 祈福名家幼儿园 · Mingjia Kindergarten

Look south from the lane beside the Hongfu Road works. Two bands of dark lettering mark the blue entrance bay. The school extends behind it around two open courts.

## Sources

- [Guangzhou environmental filing, PDF page 111, Figure 3](https://sthjj.gz.gov.cn/attachment/7/7759/7759625/10033382.pdf#page=111) identifies the campus and includes the southern wing. The highlight is an environmental receptor boundary. It does not locate individual walls. The [BC0104016 works](https://ghzyj.gz.gov.cn/attachment/8/8086/8086040/11035730.pdf) are across the lane to the west.
- The [school profile](https://www.shangnaxue.net/school/1174884348824965121.html?cid=104) describes 18 activity rooms, a synthetic track, outdoor sports, sand and water play and planting. Its [photograph](https://qnimage.51xuetang.com/Fn1r7CehO_eM89gtOGDyBaN6qLGL) shows three levels, white window grids, tilted lower panes, lavender frames, horizontal louvres, two name bands, a blue portal and red lanes on blue surfacing.
- A [joint admissions listing](https://www.shangnaxue.net/a/1379704677899210754) gives 鸿福东路 east of the shops. [Another directory](https://xuexiao.chahaoba.com/xuexiao_details/117977) gives 育儿路1号. The model uses only the school name.

## How the estimate works

The original 70 × 38 m rectangle covered the courtyard. Four outlines now follow the roofs visible in Esri World Imagery at zoom 19. The local axes turn 21.3° clockwise from east and south around game coordinates (960, −572). Allow several metres of uncertainty in the wall positions, especially under overhangs. No imagery is included.

| Roof | Model | Evidence and assumptions |
| --- | --- | --- |
| North | Three levels | The model places the photographed entrance on this wing. The 2019 road view shows teaching windows here. See the discrepancy below. |
| East | Two levels | A pale stepped return overlooks a green surface. Its height is estimated. |
| Central | One level | A continuous reddish strip separates two courts. Its enclosure and use are uncertain. |
| South | Two above the court | A lower row faces downhill. The stepped outline follows the cut corner and projecting ends. Heights are estimates. |

The radial feature is interpreted as an open shade and the pale lobed area as decorative paving. The precise play equipment, track location, trees, boundary railings and entrance stairs are inferred. Terraces accommodate the hill without changing road or ground elevations. The approach meets the west pavement. The original record stays in the source array.

Run `node --test tests/mingjia.test.mjs` to check the source guard, roof and road clearances, entry detail and ground contact.

## Road to entrance on mobile

Compare [the approach](../index.html#survey/954/-630/201/6/68/2.6) to the school photograph above. The projecting blue bay, white mullions, pair of dark name bands, lavender spandrels, clipped beds and the red track behind the main wing now appear in both graphics profiles. The compact renderer replaces the four plain shells while retaining their map outlines. [The browser walk](../tests/estate-east.cjs) crosses the apron from the west, climbs the 21 visible steps to the 47.2 m game landing and walks back down. The riser count, planting, exact glazing and route from the street are inferred. The profile photo establishes the entrance treatment. The Clifford School films cover another site.

## Street windows and entrance uncertainty

The [4 November 2019 north approach](https://mapsv0.bdimg.com/?qt=pdata&pos=1_0&z=4&sid=09004800121911041015341998V&from=PC), [adjoining panel](https://mapsv0.bdimg.com/?qt=pdata&pos=1_7&z=4&sid=09004800121911041015341998V&from=PC) and [next camera east](https://mapsv0.bdimg.com/?qt=pdata&pos=1_7&z=4&sid=09004800121911041015353248V&from=PC) show classroom glazing and vertical blue panels where the game places the named portal. The camera positions are about (951, −630) and (961, −626) using the [local Baidu conversion](estate-north-gaps.md). The profile photo has a level open area in front of the doors. A courtyard-facing entrance is possible. Its precise location remains unresolved, so the existing street connection and staircase remain provisional. The game uses the photograph for the broad blue band between the upper glazed sections, tilted panes and a small grey bin at the right. The door pulls and dimensions are estimates.

[Face the southern wing](../index.html#survey/925.71/-513.64/21/22/65/1.7). The 3 May 2017 [western view](https://mapsv0.bdimg.com/?qt=pdata&pos=1_3&z=4&sid=09004800011705030912102349B&from=PC), [next view](https://mapsv0.bdimg.com/?qt=pdata&pos=1_3&z=4&sid=09004800011705030912126779B&from=PC) and [continuation](https://mapsv0.bdimg.com/?qt=pdata&pos=1_4&z=4&sid=09004800011705030912102349B&from=PC) show projecting indigo surrounds, narrow paired windows, pale blue infill and two horizontal louvre bands. The lower row is partly hidden by trees. The game fits it below the play court level, retaining the roof height. The bay spacing, ground floor and level difference are inferred. The parked cars and paving in the 2017 view do not establish a present-day public road here.

Run `node tests/mingjia-walk.cjs` with Playwright and a local source server in `RIDE_URL`. Use `SOUTH=1 node tests/mingjia-walk.cjs` for the separate view from the lower verge. In full Chromium and touch WebKit the apron and stair round trip covered 71 m, reaching the 47.2 m landing with maximum 13.54 cm height change per tick. The lower verge circuit covered 12.92 m. Replacing boxed window bars and awnings with visible faces reduced the school estimate from 18,939 to 18,921 triangles including the new details. The source module grew 782 bytes gzipped.

The south camera is on a short unpaved verge beyond the modeled classrooms. The first placement audit rejected this viewpoint because the verge lacks both a raised slab and a road centreline. The game now recognises just the strip checked on foot. The collision, water and deck checks remain active. The southern test clicks or taps **Walk**, verifies that the player stays within 1 cm of the viewpoint, then walks the 12.92 m return route. It does not establish access to the grounds.
