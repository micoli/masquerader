import type { BuildingJson } from './buildingSchema'

const line = (value: unknown) => JSON.stringify(value)

const block = (items: string[], indent = '    ') => (items.length ? `[\n${items.map((item) => indent + item).join(',\n')}\n  ]` : '[]')

// One entry per line, so that a building diffs and reads like a plan.
export const formatBuilding = (b: BuildingJson): string => {
  const rooms = Object.entries(b.rooms).map(([name, rect]) => `${line(name)}: ${line(rect)}`)
  return `{
  "id": ${line(b.id)},
  "width": ${b.width},
  "height": ${b.height},
  "spawnRoom": ${line(b.spawnRoom)},
  "universe": ${line(b.universe)},
  "wallSkin": ${line(b.wallSkin)},
  "icon": ${line(b.icon)},${b.players ? `\n  "players": ${line(b.players)},` : ''}${b.enabled === false ? '\n  "enabled": false,' : ''}
  "rooms": {\n${rooms.map((room) => `    ${room}`).join(',\n')}\n  },
  "corridors": ${block(b.corridors.map(line))},
  "doors": ${block(b.doors.map(line))},
  "templates": ${block(b.templates.map(line))},
  "passages": ${block(b.passages.map(line))},
  "sabotage": {
    "lights": ${line(b.sabotage.lights)},
    "boiler": ${line(b.sabotage.boiler)},
    "communications": ${line(b.sabotage.communications ?? [])}
  },
${b.elderSigns ? `  "elderSigns": ${line(b.elderSigns)},\n` : ''}${b.beacons ? `  "beacons": ${line(b.beacons)},\n` : ''}${b.maxMimics === undefined ? '' : `  "maxMimics": ${b.maxMimics},\n`}${b.monsters ? `  "monsters": ${block(b.monsters.map(line))},\n` : ''}  "furnishings": ${block(b.furnishings.map(line))}${b.cameras?.length ? `,\n  "cameras": ${block(b.cameras.map(line))}` : ''}${b.screens?.length ? `,\n  "screens": ${block(b.screens.map(line))}` : ''}
}
`
}
