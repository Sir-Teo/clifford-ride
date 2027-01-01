# Light inside the school

Rooms have their own camera exposure, lower than the grounds at night. It settles in about a second as a walker comes through the door. Paper, tile joints and desk edges keep their contrast. The [room light](../school-light.js) keeps window light apart from lamp light, so after dark the lamps alone shape the walls, desks and floor.

A roofed room ignores the estate's sun, sky and street lamps. They used to pass through the walls, which turned one wall orange at sunset and left the theatre and dormitory nearly black at night. Each room now has one level for day, sunset and night, and neighbouring rooms match through an open door. The atrium and the courtyard garden are open to the sky and keep the estate light.

There are no point lights indoors. Ten used to follow the walker at night. Each change in their number made the browser recompile every material in view at a doorway. The levels are chosen by eye. No source shows these rooms after dark.

The [window view](../school-outlook.js) has three states:

* By day the painted strips stay. Corridor and sports hall panes show pale sky, tree crowns and a distant block.
* At sunset the tint runs from amber near the ground to violet overhead.
* At night the glass is almost black. Some windows opposite are lit. The ceiling lamps are mirrored at their actual positions and move with the walker.

Classroom windows across the atrium are switched on or off one bay at a time after dark. Drawn curtains stay lit from the room side.

The views and the night levels are inferred, including the lit block, its distance and the choice of lit classrooms. No source was checked for these rooms after dark. Sources for the rooms themselves are in the [campus film guide](school-bilibili.md).

## Fittings

Most of the [small fittings](../school-details.js) are inferred: door closers, switches, conduit, sockets, smoke detectors, extinguisher boxes and alarms. They follow ordinary school practice, not a survey. This includes the switches and sockets in the CA room, fitness room, dance studio, badminton hall and Science Lab hall.

Boxes and cylinders that stand on the floor have no underside. That pays for the rounder stools, fruit, cushions and cups.

The award cases in the ground gallery and their individual cups are [filmed](school-international-hall.md). The turned stems and looped handles fill in details the film does not resolve. The lantern shape in 510 and the rounded stool seats are inferred.

The view adds no texture. The fittings add less geometry than the hidden lamp ends they replaced in each classroom. [One test](../tests/school-small-fittings.test.mjs) checks that the switches and sockets added in six rooms sit on a wall in clear view. [Others](../tests/school-outlook.test.mjs) check the three states, the mirrored lamp positions, wall clearance and walking collisions.
