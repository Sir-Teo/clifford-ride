# Matching footsteps to the pavement

Watch a walker from the side while riding slowly alongside. The supporting shoe should stay close to the pavement as the body moves forward. When a person slows, the walk should slow too. In the simpler crowd visible while the avatar pack loads, shoe and skin colours now stay fixed as the legs swing.

[Unreal's distance matching](https://dev.epicgames.com/documentation/unreal-engine/distance-matching-in-unreal-engine) uses the distance a character travels to select an animation pose. Clifford Ride already tracked each pedestrian's travel. The missing information was how much distance *each frame* represented. All numbers here come from the game's own [Microsoft Rocketbox avatars](../models/ROCKETBOX-LICENSE.txt).

[The measurement](../tests/walk.test.mjs) reconstructs each shoe vertex below 9 cm in the original mesh using the weighted joint matrices in the packaged animation. For each of the 24 intervals in a cycle, it selects the lowest vertex halfway through the interval, then measures how far that same vertex moves backward. Matching that motion to travel along the path reduces sliding as weight shifts from one foot to the other.

[Three profiles](../walk.js) store the mean motion and starting sole height of each interval, rounded to the nearest millimetre, using the detailed meshes. The original step field identifies each group. Both levels of detail use the same timing so a change of mesh leaves the walk uninterrupted.

| Avatar group | Original cycle | Measured cycle at model scale |
| --- | ---: | ---: |
| 5 adult female models | 1.373 m | 1.522 m |
| 7 adult male models | 1.109 m | 1.221 m |
| 1 child model | 0.876 m | 0.964 m |

[The crowd update](../life.js) scales the stride for each person, selects the two poses bracketing the distance walked, and applies their blended sole height to the instance transform. The visible body and its shadow use that same transform. The calibration leaves route choice, speed, the random stream, stationary poses and scooter seating unchanged. It adds no draw calls.

## Checks

Run `node --test tests/walk.test.mjs` from the repository root. Across all 13 avatars at both levels of detail, the mean sum of absolute forward and backward slip per cycle fell from **151.91 mm to 11.91 mm**. The largest absolute sole offset at interval starts and midpoints fell from **52.73 mm to 11.93 mm**. The tests also exercise the live crowd update with three walking speeds, varying simulation steps, a change of mesh and a stop.

These are geometric estimates on a straight, level path at model scale. On a turn, the feet rotate with the body. The game still samples pavement height under the centre of the person, so a shoe can briefly clip a kerb or float on a slope. The simpler fallback figures use their own procedural joint motion.
