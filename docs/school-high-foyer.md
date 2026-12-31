# From 小广场 to the CA classroom

[Stand on 小广场 facing 中学](https://teozeng.dev/clifford-ride/#campus/high). Go straight between the two narrow piers. Inside the glass entrance, turn right at the blue classroom sign. Climb towards the tall window, turn left around the end of the dividing wall and take the return flight. At the top, turn right into the corridor. Follow the handrail past the two bags and tall plant. Turn left for the [project tables and four open rooms](secondary-gallery.md). On the right, the open turquoise door leads into the [CA classroom](school-ca.md).

On the way out, turn left at the green exit sign. Look for the low green plate at the foot of the stairs. From the lobby you can see the International Building across the square. Cross to [Room 105](https://teozeng.dev/clifford-ride/#campus/international) or turn left towards 5号门 and the [two-sided school warning](west-warning.md) on 学院路.

## Which details come from the films

| Reference | Visible detail |
| --- | --- |
| [2019 graduation film, 02:03–02:05](https://www.bilibili.com/video/BV1w4411K7jb/?t=123) | Follow the background as the shot turns. Narrow white piers divide the recessed entrance, clipped shrubs flank the approach and a yellow bus shows beyond the planting. The camera then swings towards the glass doors across the plaza. |
| [CA film, 00:15–00:16](https://www.bilibili.com/video/BV1ft411Q7r5/?t=15) | At 15.61 seconds a wall handrail slopes away behind the divider. The two runs meet on a pale tiled landing. A tan skirting strip follows the slope. |
| [CA film, 00:16–00:17](https://www.bilibili.com/video/BV1ft411Q7r5/?t=16) | At 16.24 seconds a bilingual caution label folds across the horizontal tread and vertical riser. Short yellow and black marks continue up the centre of the stairs. |
| [CA film, 00:17–00:21](https://www.bilibili.com/video/BV1ft411Q7r5/?t=17) | A low green sign appears near the base of the corridor wall, followed by a socket and a dark floor stop beside the worn red door frame. |

## What the walk estimates

The [2025 open-day guide](https://www.sohu.com/a/866681099_121293471) links activities to 中学楼 and the inner courtyard. The [Secondary programme](https://www.cliffordsecondary.com/) describes homerooms on the first three floors and its bilingual English department on the fourth. Neither identifies this CA classroom. The second-floor location, turn direction, two runs of eleven steps, 3.6 m rise, window, wayfinding signs and position of the glass entrance within the recess are game estimates. The films cut between locations.

## The corridor

The 2018 CA film shows tan skirting and a pale tiled floor at [00:18–00:22](https://www.bilibili.com/video/BV1ft411Q7r5/?t=18). At [01:23–01:26](https://www.bilibili.com/video/BV1ft411Q7r5/?t=83), dark gridded glazing extends along the left wall. A low rail meets a white pier on the right. A round wall fitting, luggage-like silhouettes below the rail and foliage beyond the pier are visible against the bright end of the hall.

The film does not establish that these scenes share a hallway. The [model](../school-high-foyer.js) fits them into the existing three window bays. The rail height of about 1 m, two school bags, plant pot and colours are estimates. The plant sits on the near side of the pier to keep the open CA doorway clear. The purpose of the round fitting is unknown.

## Checks

The [stair model](../secondary-stair.js) shares the exterior coordinates with the [corridor](../school-teaching-walk.js). The corridor and classroom load at the threshold. The landing hides the exterior behind the central wall. The [entry tests](../tests/school-entries.test.mjs) compare the height underfoot with all 22 tread surfaces, check both directions and verify all four side-room returns. The [browser walk](../tests/campus-walk.cjs) starts at booth 28, crosses at Gate 5, visits 105, crosses the square, climbs to the gallery, visits all five rooms and comes back down.

## Looking north across the square

The open pair of doors frames the International Building. From the lower lobby the game uses the two jambs, sill and lintel to limit the outdoor geometry it draws. The 43 m separation and the bounds of the opposite facade come from the game map. The 16 m roof guard and 95 m viewing distance beyond the doors are rendering margins. The game keeps the full view near the sill and whenever a sight line might clear the roof or a corner. Objects that cast shadows stay available to the shadow pass.

Run the [doorway comparison](../tests/international-visibility.cjs) with `SECONDARY=1` and repeat with `WEBKIT=1`. It checks nine views including a night view and turns to either side. At 4 m inside the lobby, facing straight out in daylight, desktop Chromium drew 306 batches instead of 535 and compact WebKit drew 84 instead of 167. The comparison reads back every colour channel against the unrestricted scene. No extra textures or models are needed.
