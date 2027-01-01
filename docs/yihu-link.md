# The private drive behind 倚湖湾 16座

From the [brick crossing on the lake road](../index.html#survey/622/733/95/3/71/1.94), head uphill past the green notice cases and a red-rimmed mirror. Follow the [bend by the white minivan](../index.html#survey/659/742/92/8/74/1.81) to the [fork at the kindergarten](../index.html#survey/694/735/249/-6/74/1.88). Across the fork a small white booth carries the red number [56](../index.html#survey/700/738/30/2/70/1.81). Its open door faces the black and yellow strip on the [approach from 15座](../index.html#survey/703/743/330/1/76/1.81).

## Two camera passes on 2 May 2017

The first Baidu sequence follows 倚湖路. The second goes through the fork, along the side of 16座 and out to the lake. Views of the same parked vehicles, signs and lamps from both sides establish which branches meet.

| Views | Features used |
| --- | --- |
| [Approach](https://map.baidu.com/@12617293.91,2610552.62,19z#panoid=09004800121705021552312359B&panotype=street), [side window](https://map.baidu.com/@12617286.23,2610556.77,19z#panoid=09004800121705021552289789B&panotype=street), [reverse view](https://map.baidu.com/@12617281.15,2610558.51,19z#panoid=09004800121705021602482509B&panotype=street) | Cream booth with a shallow hipped roof, red 56, side window and hinged door. A white hatchback stands beside it. A striped rubber hump crosses the lane. The opposite corner has a mirror, litter bin and school warning. |
| [School road](https://map.baidu.com/@12617281.15,2610562.8,19z#panoid=09004800121705021552271179B&panotype=street), [near the gate](https://map.baidu.com/@12617276.86,2610576.0,19z#panoid=09004800121705021552242369B&panotype=street) | The school warning reads 学校路段 and 减速慢行. The no-entry disc is on the school side. The black SUV and silver saloon face away from the [kindergarten entrance](lakeside-kindergarten.md). The game sets the SUV back from the opening. Historical signage is shown without assuming present access restrictions. |
| [Approach to the bend](https://map.baidu.com/@12617274.32,2610553.13,19z#panoid=09004800121705021602452749B&panotype=street), [white piers](https://map.baidu.com/@12617263.23,2610550.87,19z#panoid=09004800121705021602419009B&panotype=street), [silver posts](https://map.baidu.com/@12617252.16,2610547.58,19z#panoid=09004800121705021601366639B&panotype=street) | A white arrow beside the dark MPV, an amber globe lamp, pale gateposts and rounded shrubs. Small posts separate a white minivan from the walk. A red car stands beside low chains supported by yellow and black posts. |
| [Hydrant](https://map.baidu.com/@12617245.19,2610553.22,19z#panoid=09004800121705021601326719B&panotype=street), [driveway](https://map.baidu.com/@12617236.84,2610556.26,19z#panoid=09004800121705021601306979B&panotype=street) and [mirror](https://map.baidu.com/@12617227.92,2610559.34,19z#panoid=09004800121705021601287069B&panotype=street) | A red hydrant among shrubs. The mirror stands on the apartment side. A separate descending garage ramp across the road has white retaining walls and a pair of drains. The [garage descent](yihu-garage.md) is rideable as far as the visible portal. |
| [Mouth of the drive](https://map.baidu.com/@12617218.17,2610560.89,19z#panoid=09004800121705021601262359B&panotype=street), [south approach](https://map.baidu.com/@12617211.27,2610553.26,19z#panoid=09004800121705021601231629B&panotype=street) and [north approach](https://map.baidu.com/@12617213.84,2610562.78,19z#panoid=09004800121705021603202849B&panotype=street) | Two green cases below a white hood. Three cars occupy the apartment side. Red brick paving continues across the main road between the two existing humps. The Baidu camera label is 环湖北路. The game's road 5 here retains its mapped name 环湖南路. |

## Fit, grade and clearance

The [drive](../yihu-link-plan.js) follows the eight unnamed cameras from the second sequence. Its centre line runs about 80 m between the existing roads. Near 15座 the raw camera trace comes within 0.51 m of the tower. The fitted centre line passes up to 5.1 m north of the recorded points so there is room for a 6 m carriageway and planting. A clear 5 m corridor remains more than 65 m inside the outer 祈福新邨 boundary. The [paving, parking and fixtures](../yihu-link.js) also lie within the 倚湖湾 district. Both roads retain their original routing. This driveway is rideable as a private connection without adding a road to the navigation graph.

The drive climbs from about 22.8 to 30.6 m in the game. Twelve terrain samples smooth the sharp rise behind 15座. Measured over 2 m intervals on the centre line, the steepest grade drops from 27.2% to 15.8%. The highest foundation points under both towers and the school gate position stay fixed. Elevations, exact bends, setbacks, sign sizes, notice contents, vehicle colours and plant placements are estimates. The mirror surfaces use a fixed tint.

The nine older parking pads ran past the fork in a continuous row. They are replaced by five spaces on 倚湖路 and six on the drive. [Tests](../tests/yihu-link.test.mjs) check the kerb openings, 2.4 × 5.2 m vehicle envelopes, school access, surface heights, paint, both terrain profiles and the booth geometry. In both compact and full, bike tests with moving traffic paused covered the private drive in both directions, turns to and from each end and both directions on roads 5 and 19.

```sh
node --test tests/yihu-link.test.mjs tests/lakeside-verge.test.mjs tests/parking-grade.test.mjs tests/speed-humps.test.mjs
SELECT='^(5|19)$' QUALITY=compact node tools/estate-rides.cjs
SELECT='^(5|19)$' QUALITY=full node tools/estate-rides.cjs
```

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.

## Two signs opposite the garage

[Look east from the mouth of the ramp](../index.html#survey/645/738/68/10/48/1.7). The [near view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_10&z=5&sid=09004800121705021601287069B&from=PC) and [left edge](https://mapsv0.bdimg.com/?qt=pdata&pos=3_9&z=5&sid=09004800121705021601287069B&from=PC) show a red-rimmed 20 and a blue straight-ahead arrow. They stand above the last dark saloon between the mirror and the hydrant. From [farther along the drive](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800121705021601306979B&from=PC), two dark backs face the bend. All three crops are from 2 May 2017. This is a historical detail. Current traffic rules are unverified.

The pole stands 29.7 m along the modelled drive, 4.42 m to the left. Those distances, the 69 cm disc diameter, mounting height and angle are estimates. The signs reuse the booth's number strokes. Seven short beams per chain span preserve the dip and three red markings. The linked desktop view kept 532 draw calls and added 56 triangles including the shadow pass.

Run the [walk](../tests/yihu-link-walk.cjs) with a local source server in RIDE_URL. Full Chromium and compact touch WebKit each covered 99.15 m past the pole, down to the dark portal and back to the driveway. The largest height change was 4.86 cm per step. The [geometry checks](../tests/yihu-link.test.mjs) include the direction of the faces, clearance from the cars and the pole's collision footprint.

## Paint on the slope behind 16座

[Look down on the paired arrows](../index.html#survey/637.6/735.2/100/-87/75/7.05). A [2 May 2017 view by the dark MPV](https://mapsv0.bdimg.com/?qt=pdata&pos=2_2&z=4&sid=09004800121705021602452749B&from=PC) shows a white shaft with a broad tapered head on the curve. The game uses this outline for all three arrows along the drive. Their positions and dimensions remain estimates. The heads now taper continuously along the slope, including the one that spans a bend. Twelve overlapping strips previously gave each arrow a stepped edge.

At the paired arrows, full Chromium submitted 56 fewer triangles and compact WebKit 44 fewer. Draw counts held at 88 and 66 respectively. The road surface, driving directions and parking clearances are unchanged.

A separate check extended the ramp walk to pass all three arrows in both directions between stations 13 and 62 m. Both browsers covered 210.98 m with a maximum step of 4.86 cm.

## Sliding window at booth 56

[Face the open door from the bend](../index.html#survey/700.83/737.58/43/-3/53/1.635). On 2 May 2017 the [side camera](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800121705021552289789B&from=PC) shows a pale sash over the fixed pane with a narrow slip behind the glass. The [next panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021552289789B&from=PC) shows the outer trim. From [behind the white hatchback](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800121705021602482509B&from=PC), two recessed panels continue under a second window on the back wall. The [southern view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_5&z=5&sid=09004800121705021552312359B&from=PC) locates the opening beside the hinged door. The pane overlap and trim dimensions are estimates. The paper carries no readable text.

The [booth tests](../tests/yihu-link.test.mjs) check the offset and overlap of the two panes and the exposure of the back window beyond the wall. Both browsers walked 36.47 m around the fork, with a 3.95 cm maximum step. The view above gained 14 triangles with the same 550 calls in Chromium and 256 calls in compact WebKit.

## Behind the silver posts

[Look along the garden walk](../index.html#survey/662/745/109/-10/80/1.85). The 2 May 2017 Baidu camera beside the white van shows a [concrete walk beyond the posts](https://mapsv0.bdimg.com/?qt=pdata&pos=4_13&z=5&sid=09004800121705021601366639B&from=PC) and [green verge](https://mapsv0.bdimg.com/?qt=pdata&pos=4_12&z=5&sid=09004800121705021601366639B&from=PC). The [next angle from the east](https://mapsv0.bdimg.com/?qt=pdata&pos=4_2&z=5&sid=09004800121705021602419009B&from=PC) and [adjacent panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_3&z=5&sid=09004800121705021602419009B&from=PC) show how the walk meets the parking pad beside the van.

The game uses a roughly 13 m strip at the apron height, turning into the garden. The 2.58 m width, planting intervals, palm offset and bend are estimates. The views do not establish a through route or a particular building entrance beyond the trees. The [walk check](../tests/yihu-garden-walk.cjs) starts in the drive, passes between two posts and returns from the bend. Both profiles covered 41.26 m with a maximum step of 5.23 cm.

## Mirror and sign casings

[Look back at the mirror by the garage](../index.html#survey/650/734/313/5/55/1.8) or [toward the fork](../index.html#survey/693/739/117/4/58/1.85). The 2017 mirror, reverse and school-road views above locate the two mirrors and the no-entry sign. Their poles previously projected through the faces. The casings now sit ahead of the poles with a continuous edge. The 36 mm casing depth and mount offsets are estimates. The [curved faces](#curved-mirrors-and-the-school-warning) below supersede the original fixed tint.

The [geometry checks](../tests/yihu-link.test.mjs) verify clearance from the poles and outward face directions. In the original pass, filling the 24-sided discs from a rim vertex closed the central holes. Together the two mirrors and three signs then used 526 triangles for their discs and edges, down from 624. The module grew by 187 bytes with gzip level 9 and uses the same materials. Full Chromium walked 99.15 m from the signs to the ramp and back. Compact WebKit covered 122.27 m along the drive to the fork and back, with a maximum step of 4.26 cm.

## Notice cases beside the brick crossing

[Look toward the two cases](../index.html#survey/629.1/731.1/33/-5/51/1.73). The Baidu pass on 2 May 2017 shows [uneven rows of loose notices](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021601262359B&from=PC) in the left case. The [adjacent panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021601262359B&from=PC) shows a picture grid and two small slips over exposed brown backing. On the [north approach](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800121705021603202849B&from=PC), the two inner posts stand apart under the shared hood. The gap, paper sizes and colours are estimated. The marks suggest printed matter without reconstructing unreadable text.

The collision rectangle stays fixed. The [walk test](../tests/yihu-link-walk.cjs) now steps off the brick crossing to face the cases before continuing to the garage. Both profiles covered 128.01 m with a maximum step of 4.86 cm. Replacing the box-built sheets and print with 57 flat faces and splitting the centre post saves 43 boxes overall. The minified module grew by 271 gzip bytes with no additional images.
The linked view drew 258 fewer triangles in each profile. The flat faces cost one extra draw call, reaching 656 in full Chromium and 250 in compact WebKit.

## Door and plaques at booth 56

[Look through the doorway](../index.html#survey/704/736.58/12/-4/68/1.56). The May 2017 [left edge of the lintel](https://mapsv0.bdimg.com/?qt=pdata&pos=3_5&z=5&sid=09004800121705021552312359B&from=PC) and [next tile](https://mapsv0.bdimg.com/?qt=pdata&pos=3_6&z=5&sid=09004800121705021552312359B&from=PC) show a broad red plate and a small dark one beside 56. The [lower tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_6&z=5&sid=09004800121705021552312359B&from=PC) shows two dark hinges and the frame around the upper pane. A tree obscures part of the door. The reverse face, dimensions and colours are estimates. The plate text is unreadable.

The two faces of the pane, frame, hinges and plates use eight quads in the window casing batch. They replace two boxes, saving eight triangles. The fixed open door retains its collision line. The [walk from the garage](../tests/yihu-booth-walk.cjs) turns back at the threshold on the booth side of the parked car. Chromium and compact WebKit both covered 130.81 m with a maximum step of 4.23 cm.

In compact WebKit, grouping these faces with the metal fittings caused the close doorway view to draw 2,514 extra triangles. With the casing batch, the same view drew 400,036 triangles in 257 calls, down eight triangles at unchanged call count. Full Chromium also saved eight triangles with 755 calls.

## The van apron and hydrant

[Stand beside the van](../index.html#survey/661.92/747.65/87/-18/80/1.51) and look across the concrete. The [first two posts](https://mapsv0.bdimg.com/?qt=pdata&pos=4_12&z=5&sid=09004800121705021601326719B&from=PC) and [remaining four](https://mapsv0.bdimg.com/?qt=pdata&pos=4_13&z=5&sid=09004800121705021601326719B&from=PC) appear in adjoining panels of the same 2 May 2017 panorama. A small light plate sits low on the fourth post. Two round covers each have two lifting holes. The [opposite angle](https://mapsv0.bdimg.com/?qt=pdata&pos=4_2&z=5&sid=09004800121705021602419009B&from=PC) confirms the silver caps and square bases of the striped chain posts. [Across the drive](../index.html#survey/656/739/0/-19/65/1.6), a [red hydrant](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800121705021601326719B&from=PC) stands behind the [alternating red and white chain](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021601326719B&from=PC).

The post spacing, plate dimensions, cover positions and hydrant profile are estimates. The far post is upright in the model. Both covers follow the existing sloping apron with no change to walking height. The eight chains use crossed strips and keep their original collision lines. Each striped shaft has a single top cap. The [fittings tests](../tests/yihu-posts.test.mjs) check the six posts against the path through the centre and verify both covers and the chain ends.

The [garden walk](../tests/yihu-garden-walk.cjs) covered 41.26 m out and back through the centre opening in full Chromium and compact WebKit. The maximum height change was 5.24 cm. The [booth walk](../tests/yihu-booth-walk.cjs) covered 130.81 m from the garage to [booth 56](yihu-booth.md) and back in each browser.

## Curved mirrors and the school warning

The [garage mirror](../index.html#survey/648/730/260/8/55/1.8) appears across the join between the [upper](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800121705021601287069B&from=PC) and [lower](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021601287069B&from=PC) panels of the May 2017 panorama. The red hood projects furthest above the centre of the glass. At the [other fork](../index.html#survey/696/742/90/8/55/1.67), the [view from the drive](https://mapsv0.bdimg.com/?qt=pdata&pos=4_13&z=5&sid=09004800121705021602452749B&from=PC) shows a similar mirror on a green pole.

Both use the existing metal finish. The curved normals respond to the sky as the camera moves. No vehicles or buildings are reflected. The 79 cm radius of curvature, hood projection, support height and shading are estimates. Each mirror uses 119 vertices instead of 228 and adds 20 triangles for the curvature and hood. The [link tests](../tests/yihu-link.test.mjs) check triangle winding, clearance from the pole and visor depth.

From the street, [look back at the school warning](../index.html#survey/701/747.5/332/10/63/1.71). The [front](https://mapsv0.bdimg.com/?qt=pdata&pos=3_13&z=5&sid=09004800121705021602452749B&from=PC) establishes the black frame and lettering. The thickness and rear finish are inferred. The [side view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800121705021602482509B&from=PC) shows a pale open bin and loose rubbish. The model keeps a single upright bin, with an inset liner and raised rim. It omits the loose rubbish. The five sign and mirror posts and the bin now extend into the sloped ground.

The [north walk](../tests/yihu-north-link-walk.cjs) passes this fork and follows the path from 13座 to the kindergarten doors and back out past 16座. It covered 267.05 m in both full Chromium and compact touch WebKit, with a maximum step of 3.11 cm.

## Walking up to the notice cases

The [left side of the street view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800121705021601262359B&from=PC) shows pale paving bending around the parked car. In the [next panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021601262359B&from=PC) it passes the green case beside the herringbone bricks. The [right panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_9&z=5&sid=09004800121705021601262359B&from=PC) places the other case behind the car. The [game approach](../index.html#survey/627/731/58/-14/65/1.65) widens from 1.42 to 1.74 m towards the lake crossing. The widths, height and end at the parking bay are estimates. The first car hides the continuation.

The [footpath test](../tests/yihu-notice-walk.cjs) walks from the brick crossing to the first bay and back. Both desktop Chrome and mobile WebKit covered 15.99 m with a maximum height change of 2.21 cm. The separate [garage route](../tests/yihu-link-walk.cjs) passes the [red mirrors](yihu-mirror.md) and descends across the [drain](yihu-garage.md).

The driveway and crossing share paving vertices within each strip, retaining the original texture coordinates and triangle diagonals. Across the lane, brick and kerb batches the new walk and the closed brick edge bring the full total from 15,204 vertices to 6,033 and compact from 8,472 to 4,136. The added surfaces cost 68 triangles in full and 60 in compact. They reuse the existing kerb material.
