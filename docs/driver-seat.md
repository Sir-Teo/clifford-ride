# Driving along 学院路

[Start at Gate 5 in the driver’s seat](https://teozeng.dev/clifford-ride/#driver) or [follow the car from outside](https://teozeng.dev/clifford-ride/#drive). Both links start on the same southbound lane. Press **V** or tap the steering wheel button to switch while moving. The car keeps its position, speed and steering angle.

The dashboard counts down to the next of the [17 street stops](../campus-street.js) along 学院路. These distances follow the street axis. They refer to the model's landmarks, including the crossing near Gate 5. When facing across the street or driving elsewhere, the display shows the road and compass heading. On narrow screens, drag to the right to see the centre console. Moving forward returns the view to the road.

- Use **W** for gas, **A** and **D** to steer, **Space** to brake and **S** to reverse. On touchscreens use the left side to steer and the pedals on the right.
- Reverse in driver view to see the [guides](../reverse-guide.js) curve with the steering. They show the predicted path on a continuation of the surface under the rear axle. They cannot predict a sudden change in slope or detect an obstacle. Accelerate forward to see the dashboard again.
- Press **R** for rain. The wipers speed up as the rain builds and complete their last stroke when it clears. Press **T** to change the lighting.
- Use **F** or **Exit car**, then walk to [Gate 5](gate-five.md). The parked car stays in the scene. Approach it and press **F** to drive again.

The [sedan interior](../sedan-cabin.js), gauges and camera position are original designs. The view is from the left side of the cabin, 1.25 m above the road before slope adjustment. The [Route 1 film](road-backgrounds.md) establishes landmarks along 鸿福路 at the north end of 学院路. The [school frontage references](xueyuan-road.md) and [2017 panoramas](xueyuan-parking.md) supply the vehicle and fence details farther south.

Run `node --test tests/driver-seat.test.mjs tests/player-drive.test.mjs` for the camera, dashboard, steering and braking. Run `node tests/driver-seat.cjs` and `node tests/driving.cjs` against the local server for a drive and a return walk from the school.
