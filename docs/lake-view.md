# Looking across 祈福湖 from the west lawn

[Open the lake view](../index.html#lakeview) or [use compact 3D](../index.html?quality=compact#lakeview). A 959 × 1280 portrait viewport gives the closest comparison with the supplied Photo 1. The landscape view includes more of the trees and shoreline at both ends.

## Locating the camera

The curved row of towers with openwork roofs and gold diamonds identifies [倚湖湾](yihu-crowns.md). Looking east from the west shore puts the red-roofed shelter near the middle of the picture and the white fabric shelter to its right. The red shelter lines up with the existing boat landing at (562, 795). The round lookout on the west shore would sit behind this camera.

For the initial fit, I compared the screen positions of seven tower emblems from 15座 to 8座 with the game footprints. The high branches partly obscure the first one. I used the two shelters to check the result and kept the camera on the grass at (280, 739.6), about 1.26 m above the modelled bank. The 2.7° clockwise camera tilt follows the slope of the photographed waterline. These are estimated game coordinates. The image does not establish GPS coordinates, a camera model or the height of the photographer. At 1080 × 1440 the [projection checks](../tests/lake-view.test.mjs) allow 28 pixels horizontally and 36 vertically for the six clearer panels, plus 17 horizontally and 23 vertically for the shelters. The tower positions and storey counts are unchanged.

## Red pavilion at the boat landing

[Esri World Imagery at level 19](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427190) shows a square roof with a smaller square above it. The sides follow the northwest jetty and the long axis of the pool behind it. In Photo 1 the visible side has a taller central arch, two smaller openings and substantial pale column bases. The red eaves sit above a light cornice. A short square lantern separates the two hipped roofs.

The [pavilion](../lake-landing.js) repeats those three arches on each of the four sides. Its 12.35 m square platform sits 0.79 m above the water. The [plaza](lake-plaza.md) and the [jetty](lake-recreation.md) meet it at that height. From the [reflecting pool](../index.html#lakeplaza), ride through the central arch onto the timber deck. There is 3.08 m of clear space between the inner column bases. The steps descend along the two flanks. The back elevations, steps, tile pattern, lantern openings and individual mouldings are estimates. The [landing checks](../tests/lake-landing.test.mjs) cover the two roof tiers, column collisions, downlight positions and the level route through the pavilion.

At 959 × 1280 the top of the upper roof projects near row 772 in both the game and Photo 1. Its centre is about 13 pixels farther left in the game, and the lower roof appears wider. The model keeps the jetty alignment from the aerial. The tree canopy behind the roof also has larger gaps in the game. The distant photo gives limited detail of the opposite bank.

## Shoreline and water

The [shoreline model](../lake-view.js) includes two curved white fabric peaks on the existing deck, stone posts, clipped shrubs and a planted bank. The tree types and exact spacing are inferred. Compact mode uses the [openwork crowns and folded glazing](../lake-towers.js) on the same 14 footprints. The fabric shelter has unequal peaks joined by one curved seam. A [willow and layered planting](../lake-bank.js) partly screen its right edge.

The [two near trees](../lake-planting.js) follow the dark branches reaching in from the left and the thin young tree at the right of the photograph. The sapling stands on the grass in front of the hedge. Both crowns use branching stems and folded leaves. The lawn rises up to 42 cm toward a double row of clipped foliage. Short grass blades meet the edge of the planting without entering the path. The [west lawn](../lake-walk.js) uses a small repeating texture made from overlapping blades. Across the lake, overlapping rows of crowns screen the buildings below the towers. The trunks, hedge heights and clearings are estimated from this single angle.

The [water material](../lake-reflection.js) estimates how much sky the 14 towers, trees and shelters obscure. Tower widths come from the footprint vertices and the heights follow the rendered roofs. Two scales of moving ripples break up the vertical bands. A muted olive background sits below the overcast sky reflection. The shelter reflections trace the two fabric peaks and the open sides of the square pavilion. The [reflection pass](../lake-mirror.js) on HDR devices also uses the visible scene, including the windows, pontoon and columns. It traces rippled rays through the current depth buffer and keeps the material’s estimate at the edges and behind foreground objects. Occluded surfaces, very thin rails and objects outside the screen can disappear. Compact rendering on devices without HDR keeps the material estimate. The other ponds keep their own materials.

The final frame uses the original scene draw. The [browser test](../tests/lake-mirror.cjs) moves a red panel over the water, samples its projected mirror position with two camera inclinations and sizes, compares an unmodified pool and checks the number of drawing calls. Run it with the local server URL in `RIDE_URL`.

Run `node --test tests/lake*.test.mjs tests/shore*.test.mjs tests/tower-entry.test.mjs tests/yihu*.test.mjs` to check the camera alignment, shelter geometry, tower crowns and reflection data. Photo 1 is a visual reference and is not bundled with the game.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.

## Cycling past the western lawn

[Start on the west walk](../index.html#lakewalk) or choose **Clifford Lake** from Places. From the first photographic view, **Ride nearby** puts the bicycle about 4.3 metres behind the camera on the paved bend. Look across the water at the towers and follow the curve to the right. The same walk passes the domed lookout and joins the southern loop.

The [aerial tracing](../tools/places.py) records the clearing near (283, 767), the route through (270, 790) and (284, 815), and the way south. The [164-metre link](../lake-walk.js) interpolates the gaps between the original footpaths and the opening on 环湖西路. Its northern approach, paving, column profiles, benches, shrubs and the crest behind the hedge are estimates. The original west lookout location, roof span and column circle carry over to compact mode. The eight columns face a gap eastward so the lake remains visible.

The [geometry check](../tests/lake-walk.test.mjs) covers the joins, water polygon, growth around the path and wheel heights. The [browser ride](../tests/photo-views.cjs) uses the photo selector and the bicycle controls to reach the southern loop. It records the furthest deviation from the sampled path for each leg.

## After sunset

The [shore lights](../lake-lighting.js) include eight fittings under the west lookout and twelve in the square pavilion. Each pavilion light sits just inside an arch, with warm light falling across the ceiling, columns and paving. The twin fabric peaks pick up light from their masts. The west path has 47 flush markers in the two outer strips and eleven more on the approach from the west. These fittings, brightness levels and window occupancy are estimates from the daylight scene.

The [water shader](../lake-reflection.js) projects the nearest of the 14 tower silhouettes onto the ripples. It uses a repeatable pattern of lit rooms at the scale of the storeys, attenuated by the canopy. The two shelters reflect at their modelled positions. The reflection approximates the scene without drawing a second camera view, so individual windows can differ from the facade. The other ponds and pools keep their own water materials.

## Through the trees on the south and east paths

[Path 713 beside the twin sails](../index.html#survey/366/823/90/-10/65/2) follows a band of trees past the [boat landing](lake-plaza.md) and turns north beside the [white handrail](../index.html#survey/576/774/8/-9/66/2). [Path 718](../index.html#survey/247/854/121/-13/65/2.1) curves around the circular garden and meets 713 at the [gabled shelter](lake-access.md).

The Esri aerial tiles show [the southern tree belt](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227777/427188), [the two sides of the landing](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427190) and [a narrow strip of shore below the eastern canopy](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227775/427190). The [2017 street views](yihu-junction.md) help locate the southwest palm border. The canopy hides most of the paving. The game estimates individual tree locations, hedge ends and the width of the grass behind the rail.

The [lower trees](../lake-bank.js) shift inland where the bank narrows. The [taller row](../lake-view.js) keeps its varying heights. At the western bend, the [hedge and kerb](../yihu-junction.js) turn with the planting bed and stop on either side of the path. The [walk checks](../tests/lake-path-trees.test.mjs) require trunk centres at least 1.9 m from each path centreline and keep the planted slope clear of the eastern shoulder. These distances describe the game.

At the [eastern bend](../index.html#survey/581/751/351/-12/69/1.73) and along the [south shore](../index.html#survey/443/823/91/-10/66/1.7), the raised paving passes above the roots of the lower tree row. The [planting pass](../lake-path-trees.js) uses this height difference and each tree's reach to lift low branches while keeping the roots anchored. The clearance check samples branch joints above the middle two metres of paving in both graphics modes. The fork heights are estimates based on the tree models. The aerial views only establish where the canopy extends.

## Planting on the outer bank

Esri World Imagery shows a wooded [west bank](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227775/427186), a small red roof and pale waterfront path on the [east bank](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227775/427190), and water beside the [square landing and jetty](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427190). Using the projection in [the map generator](../tools/prep.py), the two roofs fall near (550, 698) and (562, 794). Individual shrubs, species, flower colours and the ground under the trees remain estimates.

The saved map has a 57-point outer shoreline and a 51-point island. The old generator used the island's inward offset on both rings. This put 539 shrubs roughly 90 cm inside the water on the main shore. The [correction for that export](../lake-shrubs.js) checks the complete row against the shoreline, then finds dry ground for each shrub, favouring the nearest position directly inland. It keeps the original sizes and leaves the island alone. A new export already places the rows on the land side and skips that correction.

The [planting checks](../tests/lake-shrubs.test.mjs) cover the water, the existing shrubs, the path, both red roofs and the two landings. The [wall checks](../tests/lake-recreation.test.mjs) follow the lake side of the stone courses around the bend and sample path 713 across its full riding width.
