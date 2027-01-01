# People you can play

There are [thirteen residents](../residents.js) to choose from. They are invented. Each has a nickname or a job, such as 保安阿叔 or 奶茶店员, and a line about their day. None is based on a real person. Keep it that way when adding more. The child walks, runs and jumps but does not drive.

Bodies, clothes and the walking and standing clips come from Microsoft Rocketbox under the [MIT licence](../models/ROCKETBOX-LICENSE.txt), which allows reuse and changes as long as the notice stays with the files. The player uses the same thirteen figures as the crowd. The courier's amber shirt and the retiree's grey hair are tints in the shader. A figure loads when chosen, and the last one is freed. In the compact release that is one file of about 100 kB and its two pictures.

[The body](../body-motion.js) blends the walk and standing clips with a run, jump and landing worked out from speed. Each planted shoe is held in place on the ground while the hips pass over it. The joints were measured from the clips. The running style, the lean and the way each resident carries themselves are our own.

[Getting in and out](../boarding.js) takes 0.9 seconds at most. F skips it and reduced motion turns it off. The car models have no doors, so the front door is [cut from the body](../car-door.js) when it opens. A dark cabin and two seats show behind it. The seams were read off side views of the eight models. Cars with their own model, such as the school bus, have no cut and the person fades in through the side. The driver behind the glass is drawn in the window shader and adds no draw calls.

Whoever was driving a car in traffic gets out on the other side, looks back and walks away along the pavement.

[Passers-by](../passer-by.js) look round at a runner or a slow car. If they are in the way they take a step to the side, never off a crossing or into a wall.
