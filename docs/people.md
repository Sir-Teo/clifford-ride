# People

Everybody in the game is invented. Ages, builds, faces and clothes are choices made for the game, and none is the likeness of a real person. Keep it that way when adding more.

## Who there is

There are twenty figures: eight men and nine women aged 20 to 80, and three pupils. All of them walk the pavements in full quality. [Thirteen](../residents.js) can also be played. Each of those has a nickname or a job, such as 保安阿叔 or 奶茶店员, and a line about their day. The child walks, runs and jumps but does not drive.

Clothes are what people wear on an ordinary warm day in the estate: polo shirts, 短袖衬衫, T-shirts, jeans, slacks, trainers, cloth shoes and a pair of slippers. A guard, a courier and a cleaner wear work clothes without any company's name. The pupils wear a plain white and navy tracksuit or polo shirt without a badge. The colours are assumed, as the school's published pictures were not copied.

## How they are made

[tools/folk](../tools/folk) holds the scripts. `cast.py` lists the people in words and numbers. `hero.py` builds one:

1. A MakeHuman body is shaped by age, build and a face typical of southern China, slightly uneven from left to right, and fitted to a shared 22-joint skeleton.
2. Each garment is cut around that body and dropped on it as cloth in Blender, standing as people stand. The folds are kept and carried back to the skeleton. Collars, hems, buttons, pockets and slipper bands are pieces of their own, with thickness.
3. [Hair](../tools/folk/hair.py) is a sheet that follows the head from the crown, the tie or the parting to the ends. Its picture is drawn in the same direction, so the hairline and the tips end in single hairs. A painted shadow on the scalp goes on below it. A few loose locks break the outline. Grey runs through by age.
4. Skin has one even tone with pores, a beard shadow, slightly redder ears, nose and cheeks, moles and age spots. The resting face is calm. Width of head, jaw, nose, eyes and brows differ from person to person. Fabric gets a fine weave, stripes or a small print. Only the slow folds of the simulated drape are kept, and sleeves stay close to their cut. Shade between body and cloth is baked by rays.

Weaves and prints are computed. No scanned fabric and no photograph of a person is used beyond MakeHuman's own skins. The [credits](../models/folk/MAKEHUMAN-LICENSE.txt) name every source.

| Level | Shown | Triangles | Loaded |
|---|---|---|---|
| near | the player, and others closer than 6 m | 12,100–15,700 | when somebody is within 10 m, three figures at most |
| middle | 6 to 18 m | 4,100–5,300 | after the first picture |
| far | beyond | 1,000–1,280 | with the middle level |

Compact quality keeps the plain passers-by. The player has the near mesh there too, with the smaller pictures, for about 210 kB.

The small pictures in the resident cards are renders of these same figures.

## How they move

One picture of bone matrices serves the whole crowd. Most clips were recorded for Microsoft Rocketbox ([MIT](../models/ROCKETBOX-LICENSE.txt)): walks, standing, talking, listening and telephoning. Six come from the [100STYLE dataset](https://doi.org/10.5281/zenodo.8127870) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)): the walk of somebody old and of somebody heavy, and walking and waiting with hands in pockets or behind the back. Walking with a bag, trolley, umbrella, telephone, pushchair or dog combines recorded legs with arms placed for the object. 太极 and 广场舞 are written by hand from the general look of both and follow no particular teacher or group.

[What people do](../folk-acts.js) is one word per person, such as `umbrella` or `dance`. Without one they follow habits. They turn in place with small steps, shift their weight, look where they are about to go and swing one arm more than the other. Who walks with hands behind the back, in pockets or slowly depends on age, sex and build. Only dancers move in time together.

These shares are assumptions: three quarters open an umbrella in rain, 15 % of women do in strong sun, three in ten carry shopping in the morning and two in ten later, just under half of those over 48 use a trolley for it, two in five men over 44 walk with hands behind the back, and one person in twenty-five walks a dog.

Each walk has a step table measured from that figure's own shoes, so a planted sole stays put. `node --test tests/folk.test.mjs` prints the remaining slip.

[The player's body](../body-motion.js) blends the walking and standing clips with a run, jump and landing worked out from speed. Each planted shoe is held in place on the ground while the hips pass over it. The running style, the lean and the way each resident carries themselves are our own. A figure loads when chosen, and the last one is freed. Nobody is drawn until their files are there. If they never arrive, [a plain figure](../foot-figure.js) steps in.

[Getting in and out](../boarding.js) takes 0.9 seconds at most. F skips it and reduced motion turns it off. The car models have no doors, so the front door is [cut from the body](../car-door.js) when it opens. A dark cabin and two seats show behind it. The seams were read off side views of the eight models. The few cars with their own model have no cut, and the person fades in through the side. The driver behind the glass is drawn in the window shader and adds no draw calls.

Whoever was driving a car in traffic gets out on the other side, looks back and walks away along the pavement.

[Passers-by](../passer-by.js) look round at a runner or a slow car. If they are in the way they take a step to the side, never off a crossing or into a wall.

## The light on them

Outdoors they stand in the same sun and sky as the houses. In a school room they take the room's own light: [figure-light.js](../figure-light.js) keeps a coarse copy of the light each room works out for its walls and desks and reads it at the player's place for six directions. The change runs over the first stride or two behind the door. Others in the same room share that reading. At night a figure on a pavement also takes the pool of the street lamp drawn on the ground there. [Lit shop windows](../shop-glow.js) add a soft glow of about five metres to the same map. Its strength is our choice, and shutters and dark fronts give none.

Two people who stop to talk stand about a metre apart. The recorded gestures are drawn in so that no hand reaches out further than about 30 cm from the shoulder.

A teacher and three pupils are in the [Lower Elementary classroom](../school-people.js) by day and for evening study. The room and its chairs follow the school's pictures. The lesson, the seats and the faces are invented.

## What was observed

Only the street count was. 139 public panoramas of the estate (2019 to 2022, daytime, dry) showed about four people and 0.03 umbrellas per person. The ages in the crowd lean older than the registered 14 % over 60, because older residents are out more by day. That lean is assumed.

## Building them again

Put the downloads in the folder named by `FOLK_WORK` (`src/rb`, `src/mh_mpfb2`, `src/100style`, `mhcc0`, `mhx`, and the older people pack from the repository's history in `oldpack`). With Blender's Python module run `clips1`, `motion` and `motion_out`, then `hero` and `out2` for each person. Then run `lod.mjs`, `gait.mjs`, `lod.mjs` again and `steps.mjs`. One person takes half a minute to four minutes. Run one at a time: each needs up to 4 GB.
