# Inside Building M

A walk through VinUni's Building M, opened from the building's card on the map, or with `inside/index.html#M205` at a room.

| file | what |
|---|---|
| `js/floor-1.js`, `floor-2.js`, `floor-3.js` | one floor each: rooms, walls, doors, extinguishers, viewpoints, and `detail()`, what the photos show |
| `js/core.js` | rooms and walls that repeat on every floor: stairs, lift, toilets |
| `js/plan.js` | looks of the rooms, stairs and lift, finding a room |
| `js/floors.js` | turns the plan of one floor into a model |
| `js/hall.js` | the two-storey great hall, shared by floors 1 and 2 |
| `js/build.js`, `js/surfaces.js` | mesh builder; floors, walls and signs, all drawn in code |
| `js/walk.js` | where you can stand and the shortest way to a room |
| `js/main.js` | camera, controls, floors, leading to a room |

Rooms and doors are traced from the evacuation plans on the walls of floors 1 to 3. The plans carry no scale: 82 m for the length is an estimate. Ceiling heights and windows are guessed. `SEEN` in the floor files marks rooms modelled after photos; the "Tô tím phần đoán" button colours the others. No photo is in this repository.

A room name is given only where its door sign could be read in a photo, or for toilets marked WC on the plan.

## More than one building

`inside/?toa=A` opens another building; without `toa` it is Building M. `js/plan.js` lists the buildings and explains what a building module exports. Each building's own module (`m.js`, `a.js`, `c.js` and so on) holds the size, stairs, outer walls and the "Thật hay đoán?" text; the files they import hold the rooms. `js/kit.js` has things several buildings use. Only Building M has public floor plans: where the rooms of the others lie is a guess, and the page says so. `L` is not a building: it shows typical classrooms side by side, because the pictures do not say where they are.
