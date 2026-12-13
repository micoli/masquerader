import type { Part } from './mesh.ts'
import { altar } from './models/altar.ts'
import { armchair } from './models/armchair.ts'
import { barrel } from './models/barrel.ts'
import { bed } from './models/bed.ts'
import { bell } from './models/bell.ts'
import { boiler } from './models/boiler.ts'
import { bookshelf } from './models/bookshelf.ts'
import { bust } from './models/bust.ts'
import { butterflies } from './models/butterflies.ts'
import { candelabra, candelabraStand } from './models/candelabra.ts'
import { cardReader } from './models/card-reader.ts'
import { chair } from './models/chair.ts'
import { champagneTower } from './models/champagne-tower.ts'
import { clocheTable } from './models/cloche-table.ts'
import { clock } from './models/clock.ts'
import { codex } from './models/codex.ts'
import { counter } from './models/counter.ts'
import { desk } from './models/desk.ts'
import { diningTable } from './models/dining-table.ts'
import { fireplace } from './models/fireplace.ts'
import { fuseBox } from './models/fuse-box.ts'
import { gramophone } from './models/gramophone.ts'
import { laser } from './models/laser.ts'
import { levers } from './models/levers.ts'
import { maskStand } from './models/mask-stand.ts'
import { mouseHole } from './models/mouse-hole.ts'
import { oscilloscope } from './models/oscilloscope.ts'
import { painting } from './models/painting.ts'
import { pew } from './models/pew.ts'
import { piano } from './models/piano.ts'
import { plant } from './models/plant.ts'
import { radio } from './models/radio.ts'
import { ringDial } from './models/ring-dial.ts'
import { robot } from './models/robot.ts'
import { rug } from './models/rug.ts'
import { safe } from './models/safe.ts'
import { stove } from './models/stove.ts'
import { candleTable } from './models/table.ts'
import { telegraph } from './models/telegraph.ts'
import { trayTable } from './models/tray-table.ts'
import { valve } from './models/valve.ts'
import { vent } from './models/vent.ts'
import { vials } from './models/vials.ts'
import { wireBox } from './models/wire-box.ts'

export const MODELS: Record<string, () => Part[]> = {
  bed,
  bell,
  vent,
  'wire-box': wireBox,
  'card-reader': cardReader,
  safe,
  butterflies,
  gramophone,
  'tray-table': trayTable,
  'mouse-hole': mouseHole,
  'cloche-table': clocheTable,
  'champagne-tower': champagneTower,
  'mask-stand': maskStand,
  'fuse-box': fuseBox,
  valve,
  radio,
  oscilloscope,
  laser,
  'ring-dial': ringDial,
  telegraph,
  vials,
  codex,
  robot,
  levers,
  'dining-table': diningTable,
  table: candleTable,
  chair,
  armchair: () => armchair(),
  sofa: () => armchair(1.5, 'red'),
  bookshelf,
  desk,
  'painting-portrait': () => painting('night', 'wood_dark', 'portrait'),
  'painting-landscape': () => painting('sky', 'leaf', 'landscape'),
  plant,
  candelabra,
  'candelabra-stand': candelabraStand,
  'rug-red': () => rug(2.8, 1.9, 'rug_red'),
  'rug-green': () => rug(1.9, 1.9, 'rug_green'),
  fireplace,
  piano,
  counter,
  stove,
  barrel,
  boiler,
  pew,
  altar,
  bust,
  clock,
}
