# 祈福倚湖湾幼儿园 · Lakeside Road

[Ride north along 倚湖路](../index.html#lakeside). The ride follows the street for 203.5 metres and stops opposite a red and white gate. Turn right through the opening, bear right around the slide and follow the blue court to the projecting lobby. The [map comparison](https://teozeng.dev/clifford-ride/layout.html#yihu) shows both the dark L-shaped roof and a [separate pale building with a green court](east-court.md) uphill.

## Locating the building

- The school's [contact page](https://www.cliffordipkindergarten.com/english/contact-us/) gives the Chinese name and Lakeside Road. Its [history](https://www.cliffordipkindergarten.com/english/our-school/history/) describes the move to its own campus in 2014. A [school directory](https://www.shangnaxue.net/school/1338392944303968258.html?cid=104) places the entrance opposite 倚湖湾16幢. That directory mixes several schools in its gallery, so the model draws details from the school's own photographs.
- [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) at zoom 19, columns 427191–427195 and rows 227773–227777, places the wider dark roof just east of the bend and beside the curved apartment towers. The school marker lies on this roof at (728, 711) in game metres. It remains in its original location. The model assigns this building to the school. The gate and its angle follow the road near (692.55, 709.92).
- The [facilities photographs](https://www.cliffordipkindergarten.com/english/our-school/facilities/) show a guard window, red piers, white lintel and sliding bars. Two projecting rooms with blue window guards flank the red portico in the history photograph. A matching view in the facilities gallery shows the blue play surface. Both views inform the courtyard frontage. The rooftop play area has high mesh and a view of the curved towers. Separate photos show green lanes beneath steel trusses, a slide and a shallow fenced pool alongside classroom windows.

## Following the photographs

Start at [the gatehouse](../index.html#schoolarch). The blue badge and upper row of Chinese letters stand above the lintel, with the English name below. Metal panels slide in front of the curved guard window. The reference shows a closed entrance. The game gathers the panels to one side so the bike can pass. The open book on the badge is a simplified drawing.

From [the gate](../index.html#kindergate), hold W. Steer right after crossing the threshold, then left as you pass the [spiral slide](../index.html#courtyardplay). A second start on [the play court](../index.html#playride) lines up with the portico. Hold W to pass under the canopy. The older photograph shows paving. The game uses the blue surface in the facilities view. Through [the glass doors](../index.html#lobbydoors) you can see the first flight of stairs and coloured ceiling lights. The lobby is scenery.

Follow the classroom windows to [the splash pool](../index.html#splashpool). The fence, channel drain and shallow rippling surface fit the space between the classroom and the yard. [The covered track](../index.html#sprintlanes) shows the trusses and marked lanes next to a blue terrace with a colour wheel. The view from the roof returns the bike to the gate. At night the play surface picks up light near the portico and gate. The lighting is illustrative.

## Reconstruction choices

The inner façade faces west into the elbow of the building. Its placement, the arrangement of play equipment, the track's position along the north roof, window spacing, signs, planting, pool dimensions and exact gate position are estimates. The school photographs establish the features but give no measured plan. The neighbouring light roof has no confirmed occupant.

The underlying elevation grid samples the hill every 12 metres. It would bury part of the building. [The terrain adjustment](../lakeside-site.js) sets the lower terrace at 31.32 m and the upper court at 59.4 m, tapering at the edges. The steep wooded strip and its barriers approximate the transition. Both heights are game values. The source survey and school marker remain unchanged.

Run `node --test tests/lakeside*.test.mjs tests/east-court.test.mjs` to check plan registration, terrain, signs, the arrival route, clearance and geometry. Run `node tests/garden-ride.cjs '#lakeside'` against the local game to test the approach. Run `node tests/lakeside-court.cjs` to check the gate turn, straight ride under the portico and villa path in both modes.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Elevation from Mapzen Terrain Tiles and SRTM.
