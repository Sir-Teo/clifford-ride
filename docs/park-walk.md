# 千色园 · 龟兔竞赛场

The [Clifford estate facilities guide](https://holiday.lifeabc.com/joo/index.php?Itemid=24&id=11&lang=zh&option=com_content&view=article) lists 龜兔競賽場 among the attractions in 千色園. The Chinese photo and ride menus use the simplified name 龟兔竞赛场. The guide gives no precise location within the garden.

The [far side of the court](../park-backdrop.js) follows the fourth supplied photo. Diamond mesh runs above the masonry behind the rabbit. A grey outcrop and slender palms rise beyond the tortoise. The two red circular markers have green feet. Their painted motifs, hidden faces of the rocks and exact plant positions are interpretations of the image.

Choose **Places → Qianse Garden (千色园)** in the 3D game or [ride south from the winding path](../index.html#parkride). Pedal with **W** or the screen control. The rabbit sits to the left and the tortoise to the right. The north end of the path curves west to the sidewalk on 绿怡东路. The south end meets the fan of paving at the [circular plaza](qianse.md). In the 3D map open **Places → Photo views** and choose **Qianse · Tortoise and rabbit** or **Qianse · Brick path** for the two standing views.

The fourth supplied photo shows a painted turtle with orange panels and a downturned mouth. A pale rabbit with orange inner ears lies farther along the opposite side. Both figures rest on green pads. A retaining wall runs along the left. A long fork from the tree near the rabbit carries clusters of leaves over the walk, with a gap to the far crowns. Its shape follows the overhead cover in the portrait. The [sculptures](../park-animals.js) have broad concrete feet and curved markings that follow the cheeks. The shell has irregular red seams around the orange panels and a worn streak down the front. Their collision outlines leave a passage between them.

In [the fourth photo view](../index.html#tortoise) the pale centre of the walk curves between the grey flags. On the right, a strip of red earth separates the edge stones from a [bed of strap leaves](../park-verge.js) behind a low cord. The shape of the bend, the peg spacing and the viewing angle were estimated from the photograph. The greenery and paint wear are generated locally. No image from the photographer is distributed with these models.

The [fifth photo view](../index.html#brickwalk) looks north along a separate [brick walk](../qianse-brick.js), with the sculptures behind the camera. The path curves between a tiled wall and a recessed iron drain. The side entrances, cream globe lights, pots, tree label and round metal cover follow the photograph. The signs have simple shapes because the small lettering is unreadable.

In Photo 4 the underside of the shell sits above the feet, leaving a deep green band beneath a red seam. The model now keeps the crown at the same height while raising the lip. A front lobe of the pad wraps around the flared cheeks. The eyes and frown follow the casting, and the worn stripe crosses the seam between two orange panels. The grey flags retain square joints where the pale ribbon bends around them.

Photo 5 shows dry leaves in the channel to the right of the bricks. Rusted bars sit on two narrow flanges, with a rounded end at the crossing path. Folded leaves and stalks gather at that edge and between the pavers. The [paving finish](../park-paving.js) uses one locally generated 256 × 256 texture for aggregate and stains across both sites. Joint widths, the shape of the buried drain, weathering and the positions of the fallen leaves are estimates.

The [branch geometry](../qianse-boughs.js) follows the forks above the rabbit and the trunks around the cream wall. Short roots spread into the beds. The small labelled tree has separate leaders and pale leaf sprays above the pots. Taller, narrower crowns leave openings along the path. The paving colours include uneven light beneath these openings. The exact bends, plant species and light pattern are estimates from the two portraits.

To fit both portrait views, we estimated a standing eye height of about 1.75 m. For photo 4, the ear tips, painted shell and eye spacing guided the sizes and angles of the figures. For photo 5, we projected the visible path edges onto the terrain and fitted a curve through the midpoints. A roughly 1.46 m ribbon of pink and muted green pavers widens at the side entrances. Riders can follow it through the grove and return along the west side. The far turn and return are inferred from the available space. The existing link from 绿怡东路 still offers a shorter route to the sculptures.

The photographer identified the sculptures as part of 千色园. Both casts and their collision boundaries sit within mapped garden area 135. The model puts the figures at game point (120, −304), about 47 m north of the plaza centre, with a view south between the two parallel streets. The exact spot within the garden, the dimensions of the castings, the 48 m walk and the connection to the fifth photograph are estimates.

The bicycle minimap shows both links and the northern loop. The 2D route planner uses the existing mapped park label and the closest suitable road, while the 3D Places button starts on the walk itself. The imported road graph and survey files remain unchanged.

Run `node --test tests/park-walk.test.mjs` to check mesh indices, pigments, ground levels, portrait framing, connections and bicycle clearance past the figures and cord.

At dusk, eleven ribbed bollards along the original walk and five along the northern bend cast warm pools. Two small recessed lamps pick out the figures. The lamp positions, spotlights and night colours are artistic estimates. The [lighting pass](../garden-lighting.js) uses the direction each surface faces and its distance from the fittings. It stores a light level in the unused colour channel on the garden meshes. Daylight, dusk and night share the same geometry without adding live lights.

## Surface detail and map

The turtle and rabbit sit in shaded recesses with worn paint around the shell and face, based on Photos 4 and 5. The drain follows the curve of the brick walk. The exact bend behind the vegetation and the distribution of wear are estimates. The map uses the same curved court edges and the two sculpture pad centres as the model. The coloured ovals mark the sculptures at street zoom.

## Recording the garden ride

The standalone 16-second take in [ride-footage.cjs](../tools/ride-footage.cjs) follows the approach to the clearing between the two sculptures. The camera turns right to the tortoise and then left to the rabbit. The rider coasts from about 9.5 km/h to 4 km/h. The recording uses the live 3D scene with a scripted line through it. It adds the game's original morning bird ambience during encoding. The established tour and its chapter offsets stay unchanged.

With Playwright and FFmpeg installed and `CHROMIUM_PATH` pointing to the browser, start the local game server on port 8791 and run the following from the repository root. Use an empty output folder for the frames.

```sh
RIDE_URL='http://127.0.0.1:8791/?quality=full#parkride' node tools/ride-footage.cjs qianse dist/qianse-frames
ffmpeg -n -framerate 24 -i dist/qianse-frames/qianse-%04d.jpg -i media/ride-morning.mp3 -t 16 \
  -af 'volume=8.5dB,afade=t=in:d=0.3,afade=t=out:st=15.2:d=0.8' \
  -vf 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p' \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:v libx264 -crf 16 -preset medium \
  -c:a aac -b:a 160k -movflags +faststart -metadata title='千色园 · Clifford Ride' dist/qianse.mp4
```

Run `node --test tests/film-route.test.mjs` to check wheel clearance on the path, continuity through the bend and the direction of the two glances.
