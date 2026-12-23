import type { Part } from './mesh.ts'
import { sonarBeacon } from './models/aliens.ts'
import { altar } from './models/altar.ts'
import { armchair } from './models/armchair.ts'
import { barrel } from './models/barrel.ts'
import { bed } from './models/bed.ts'
import { bell } from './models/bell.ts'
import { bench } from './models/bench.ts'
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
import { engine } from './models/engine.ts'
import { fireplace } from './models/fireplace.ts'
import { fountain } from './models/fountain.ts'
import { fuseBox } from './models/fuse-box.ts'
import * as futurist from './models/futurist.ts'
import { gramophone } from './models/gramophone.ts'
import { lampPost } from './models/lamp-post.ts'
import { laser } from './models/laser.ts'
import { levers } from './models/levers.ts'
import { lifeboat } from './models/lifeboat.ts'
import { makeupMirror } from './models/makeup-mirror.ts'
import { maskStand } from './models/mask-stand.ts'
import { mouseHole } from './models/mouse-hole.ts'
import { oscilloscope } from './models/oscilloscope.ts'
import { painting } from './models/painting.ts'
import { pew } from './models/pew.ts'
import { piano } from './models/piano.ts'
import { plant } from './models/plant.ts'
import { porthole } from './models/porthole.ts'
import { radio } from './models/radio.ts'
import { ringDial } from './models/ring-dial.ts'
import { robot } from './models/robot.ts'
import { rug } from './models/rug.ts'
import { safe } from './models/safe.ts'
import { shipWheel } from './models/ship-wheel.ts'
import { spotlight } from './models/spotlight.ts'
import { stageCurtain } from './models/stage-curtain.ts'
import { stageFlat } from './models/stage-flat.ts'
import * as station from './models/station.ts'
import { stove } from './models/stove.ts'
import * as temple from './models/sunken-temple.ts'
import { camera, flatScreen, greenScreen, screen } from './models/surveillance.ts'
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
  screen,
  'screen-flat': flatScreen,
  'screen-green': greenScreen,
  camera,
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
  engine,
  'ship-wheel': shipWheel,
  porthole,
  lifeboat,
  'stage-curtain': stageCurtain,
  spotlight,
  'stage-flat': stageFlat,
  'makeup-mirror': makeupMirror,
  fountain,
  bench,
  'lamp-post': lampPost,
  'airlock-panel': station.airlockPanel,
  'data-terminal': station.dataTerminal,
  hologram: station.hologram,
  synth: station.synth,
  'coolant-tank': station.coolantTank,
  'helmet-rack': station.helmetRack,
  beacon: station.beacon,
  'data-shelf': station.dataShelf,
  'comms-console': station.commsConsole,
  'sample-table': station.sampleTable,
  console: station.console_,
  'cryo-pod': station.cryoPod,
  reactor: station.reactor,
  reliquary: temple.reliquary,
  organ: temple.organ,
  cauldron: temple.cauldron,
  idol: temple.idol,
  basin: temple.basin,
  'ritual-circle': temple.ritualCircle,
  tentacle: temple.tentacle,
  obelisk: temple.obelisk,
  'sonar-beacon': sonarBeacon,
  'server-rack': futurist.serverRack,
  'specimen-tube': futurist.specimenTube,
  'holo-table': futurist.holoTable,
  'drone-dock': futurist.droneDock,
  'plasma-conduit': futurist.plasmaConduit,
  hydroponics: futurist.hydroponics,
}
