import type { Lab } from '../types'
import { labsPart1 } from './labs.part1'
import { labsPart2 } from './labs.part2'
import { labsPart3 } from './labs.part3'

export const labs: Lab[] = [...labsPart1, ...labsPart2, ...labsPart3]
