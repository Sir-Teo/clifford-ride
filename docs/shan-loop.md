# 山泉居 · Walking around the northern blocks

[Enter beside the pool](../index.html#survey/-1188.9/82.3/268/13/54/2.46) and follow the road past 三街. The [May 2017 gate sequence](shan-gates.md), [views of the climb](shan-climb-parking.md) and [north fork](shan-forks.md) locate the openings and parked rows. The parked cars, occupation of the lanes and pedestrian choices are estimates. The newer school fence stays in place.

The inner line on 12 meets the negative edge of 13 at stations 45.657 and 1.882 m at the fork and 166.243 and 362.77 m at the top. These stations come from intersecting the offset lines in the game. Neither motor traffic nor scooters use those pedestrian turns. Visitors coming down from the hill can take another lap or return to the gate. The outer edges stop before the junctions.

The [circuit test](../tests/shan-loop-walk.test.mjs) follows both directions through each junction and checks the gate exit. The [player walk](../tests/shan-loop-walk.cjs) traverses 559.56 m from the entrance around the parking rows and back. It reached a maximum vertical step of 2.68 cm in both browser profiles. The [driving test](../tests/shan-second-drive.cjs) pulls a car out onto road 13.

The eight garden walks use 3,666 paving triangles after reducing the regular subdivisions on w1. The original 3,778 exceeded the 3,750 target. The [height test](../tests/shan-walk-height.test.mjs) samples triangle interiors and bounds the paving error to 16 mm. The measured maximum was 14.04 mm rounded up.
