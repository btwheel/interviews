import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { crc32 } from 'node:zlib'
import { SKILLS } from '../../lib/paths.mjs'

// One stored file in a zip, which is what the Claude app takes as a skill.
function zip(name, data) {
  const path = Buffer.from(name),
    crc = crc32(data),
    head = Buffer.alloc(30),
    entry = Buffer.alloc(46),
    end = Buffer.alloc(22)
  head.writeUInt32LE(0x04034b50, 0)
  head.writeUInt16LE(20, 4)
  head.writeUInt16LE(0x21, 12)
  head.writeUInt32LE(crc, 14)
  head.writeUInt32LE(data.length, 18)
  head.writeUInt32LE(data.length, 22)
  head.writeUInt16LE(path.length, 26)
  entry.writeUInt32LE(0x02014b50, 0)
  entry.writeUInt16LE(20, 4)
  head.copy(entry, 6, 4, 30)
  const at = head.length + path.length + data.length
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(1, 8)
  end.writeUInt16LE(1, 10)
  end.writeUInt32LE(entry.length + path.length, 12)
  end.writeUInt32LE(at, 16)
  return Buffer.concat([head, path, data, entry, path, end])
}

export const skills = () =>
  readdirSync(SKILLS)
    .filter((d) => !d.startsWith('.'))
    .map((id) => {
      const data = readFileSync(join(SKILLS, id, 'SKILL.md'))
      return { id, text: data.toString(), zip: () => zip(`${id}/SKILL.md`, data) }
    })
