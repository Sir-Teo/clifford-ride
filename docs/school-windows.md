# Classrooms behind the school glass

Look up at 国际楼 from the [square](https://teozeng.dev/clifford-ride/#plaza2019) and press **T** twice for the evening. Lamps come on in the classrooms. Walk up to a ground-floor window to see the board, desks, ceiling fans and pupils at 晚自修, the evening study period. Step sideways and the room moves behind the frame.

## What is known and what is inferred

The window positions, sizes and glazing bars come from the [façade notes](academy-west-facade.md), [the International Building](international-wing.md) and the [court film](court-sideline.md). The blue-grey pleated curtains follow the [2019 graduation film](https://www.bilibili.com/video/BV1w4411K7jb/?t=203). The CA film includes a [night shot inside the school](https://www.bilibili.com/video/BV1ft411Q7r5/?t=83).

No source shows what stands behind a particular pane. These details are inferred:

- Each broad bank of windows belongs to one classroom. Narrow windows within nine metres share a room.
- Boards, displays, fans, desks, notices and passage doors follow an ordinary Guangdong classroom. The signs are blocks of colour without text.
- After dark, about 86% of rooms in the east teaching wing are lit, 74% in 国际楼, 62% in the Recreation Center, 34% in Upper Elementary and 20% in Lower Elementary. Older pupils stay later. The shares are a guess and not a timetable.
- Pupils have no faces or names.

## How it is drawn

[`school-windows.js`](../school-windows.js) sends every pane on the school elevations to one shared material. Each corner stores its place in the room, the window edges and a room number. The fragment shader follows the view ray to the walls, ceiling and four rows of desks. Sunlight entering through the window falls on the floor and desks with the shadow of the glazing bars. A reflection of the sky, broken from pane to pane, lies on top, with a line of trees along its lower edge.

The rooms add no textures and no triangles. They replace curtain strips that were built as geometry. Beyond 190 m each window falls back to a single colour. Doors, tilted vents and glass outside the school keep their previous materials. The enclosed rooms you can walk into are separate models, so the view through a window does not match the room behind the nearest door.

Run `node --test tests/school-windows.test.mjs` to check the room layout and that the shader still fits the bundled Three.js version.
