# 湖景居 · Garden driveways

[Look north on 湖景十二街](../index.html?quality=compact#survey/83.17/509.1/0/-14/60/1.65) or [look across at the opposite gate](../index.html?quality=compact#survey/83.31/515.5/180/-14/60/1.65). The [street photos](hujing-evidence.md) show the white gates and shaded drives. The locations, exact gradients and folding direction are estimates.

On the compact models the stair entrance meets the paving at 8.22 m from the back of the house, within 5 mm after rounding. Its landing is visible. Nine short approaches facing 湖景一街 have an 8 cm landing and the other 357 have 43 cm. Both graphics profiles use the same walking grade from the threshold through the gate to the street.

Each side of the compact drive keeps four corners along its upper edge. Two buried corners are enough to close the bottom, so the same sides take four triangles each. This reduces compact driveway geometry from 13,688 to 12,224 triangles and saves 2,928 vertices. The standalone garden module grows by 258 bytes at gzip level 9. Full steps, collision and material counts stay unchanged.

The [driveway test](../tests/hujing-driveway.test.mjs) checks both sides at all 366 entrances for correct face direction, buried edges and exact contact with the upper surface.

Desktop Chromium and mobile WebKit both completed the 24.48 m return walk from (83.17, 512.35) through the two gates at (83.17, 506.24) and (83.31, 518.48). Each used 104 steps with a maximum vertical change of 2.89 cm per tick.
