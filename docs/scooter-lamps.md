# Moving scooter lights

The white headlight and dim red tail lamp respond to the same time control as the car lights. Braking adds a brighter red signal to that scooter's rear lens, including during the day. The shader changes the visible lenses only. It adds no projected beam, light object or draw call. Parked scooters use the same paint mask and keep their lamps off.

## Model fit

The game rotates its [scanned scooter](../README.md#credits) to face local +Z when loading. All 9,264 vertices in the original pack have the same material tag. Projecting the existing texture onto the front and rear surfaces gives these approximate lens centres in metres.

| Lens | X | Y | Z at centre |
| --- | ---: | ---: | ---: |
| Headlight | +0.005 | 1.039 | +0.411 |
| Tail and brake light | −0.024 | 0.699 | −0.815 |

The scan's lenses sit slightly off centre. Rounded masks in model space follow those offsets. Depth limits keep light off the back of the housing and the rear plate. The built-in fallback has separate pale blue and red pieces, selected by their original vertex colours and depth before the body receives an instance tint.

The masks fit the supplied models. If the asset or axis convention changes, review them against the new geometry. These are visual details for the game's scooter fleet, with no claim about equipment fitted to any specific Guangzhou vehicle.

## Integration and checks

Install `scooterLamps(mesh)` on the moving fleet's own geometry wrapper and cloned material, preserving the existing material hooks. Call the returned `setBrake(index,active)` for each visible instance when updating its matrix. This updates one float per instance only when its state changes. The shader uses the existing vehicle brake response.

With Playwright installed and the project served on port 8791, run the isolated WebGL test below. The output PNG path is optional. Set `RIDE_URL` to use a different server.

```sh
CHROMIUM_PATH=/usr/bin/chromium node tests/scooter-lamps.cjs /tmp/scooter-lamps.png
```

The sheet shows the packed model above the fallback. The front views progress from day through dusk to night. Rear views show daytime, nighttime and nighttime braking. The test holds ambient light constant to isolate emission, checks release and verifies that braking leaves the other scooter and front lamp unchanged. It also compares parked pixels at both times of day.
