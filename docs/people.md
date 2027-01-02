# People you can play

There are [thirteen residents](../residents.js) to choose from. They are invented. Each has a nickname or a job, such as 保安阿叔 or 奶茶店员, and a line about their day. None is based on a real person. Keep it that way when adding more. The child walks, runs and jumps but does not drive.

Bodies, clothes and the walking and standing clips come from Microsoft Rocketbox under the [MIT licence](../models/ROCKETBOX-LICENSE.txt), which allows reuse and changes as long as the notice stays with the files. The courier's amber shirt and the retiree's grey hair are tints in the shader. A figure loads when chosen, and the last one is freed. In the compact release that is one file of about 100 kB and its two pictures.

[The body](../body-motion.js) blends the walk and standing clips with a run, jump and landing worked out from speed. Each planted shoe is held in place on the ground while the hips pass over it. The joints were measured from the clips. The running style, the lean and the way each resident carries themselves are our own.

[Getting in and out](../boarding.js) takes 0.9 seconds at most. F skips it and reduced motion turns it off. The car models have no doors, so the front door is [cut from the body](../car-door.js) when it opens. A dark cabin and two seats show behind it. The seams were read off side views of the eight models. The few cars with their own model have no cut, and the person fades in through the side. The driver behind the glass is drawn in the window shader and adds no draw calls.

Whoever was driving a car in traffic gets out on the other side, looks back and walks away along the pavement.

[Passers-by](../passer-by.js) look round at a runner or a slow car. If they are in the way they take a step to the side, never off a crossing or into a wall.

## The crowd

The people on the pavements are [fifteen other figures](../folk.js). They are invented too.

* Eight adults aged 24 to 74 were assembled from MakeHuman's CC0 bodies, skins, hair and clothes, with faces shaped for southern China. The [credits](../models/folk/MAKEHUMAN-LICENSE.txt) name the makers. Ages, builds, statures and clothes are assumptions.
* Five adults, two pupils and the beagle are Rocketbox models. The pupils wear a plain white and navy tracksuit without a badge. The colours are assumed, as the school's published pictures were not copied.

All figures stand on one of two shared 22-joint skeletons. One picture of bone matrices serves everybody. It holds 42 recorded or composed clips for each build: four walks, standing, talking, listening, telephoning, sitting and more. Walking with a bag, umbrella, telephone, pushchair or dog combines recorded legs with arms placed for the object. 太极 and 广场舞 are written by hand from the general look of both and follow no particular teacher or group.

| Level | Shown | Triangles | Loaded |
|---|---|---|---|
| near | closer than 6 m | 6,700 to 11,600 | when somebody is within 10 m, three figures at most |
| middle | 6 to 18 m | 3,000 to 4,900 | after the first picture |
| far | beyond | 800 to 1,200 | with the middle level |

The near level adds large pictures, pores, a cloth weave and light across the strands of hair. At every level skin scatters a little light, eyes are wet and move, lids blink and a talking mouth opens. Each walk has a step table measured from that figure's own shoes, so a planted sole stays put. `node --test tests/folk.test.mjs` prints the remaining slip.

[What people do](../folk-acts.js) is one word per person, such as `umbrella` or `dance`. Without one they follow habits. Three quarters open an umbrella in rain and 15 % of women in strong sun. Three in ten carry shopping in the morning and one in twenty-five walks a dog. These shares are assumptions.

Compact quality keeps the plain figures. A browser without `DecompressionStream` does too.

[tools/folk](../tools/folk) holds the scripts that built the files. They expect the Rocketbox and MakeHuman downloads in the folder named by `FOLK_WORK` (`src/rb`, `src/mh_mpfb2`, `mhcc0`, `mhx`, and the older pack in `oldpack`). Run `clips1`, `mesh_rb`, `mhbuild`, `motion`, `motion_out` and `folk` with Blender's Python module, then `lod.mjs`, `gait.mjs` and `lod.mjs` again.

Of these numbers only the street count was observed. 139 public panoramas of the estate (2019 to 2022, daytime, dry) showed about four people and 0.03 umbrellas per person. The ages in the crowd lean older than the registered 14 % over 60, because older residents are out more by day. That lean is assumed.

At six of nine fixed cameras the frame has the same or fewer triangles than the crowd before. The others gained at most 2 %. The International square gained 5 to 12 draw calls and the school gate about 30.
