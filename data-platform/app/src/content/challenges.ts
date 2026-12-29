import type { Challenge } from '../types'
import { challengesPart1 } from './challenges.part1'
import { challengesPart2 } from './challenges.part2'
import { challengesPart3 } from './challenges.part3'

export const challenges: Challenge[] = [...challengesPart1, ...challengesPart2, ...challengesPart3]

export { externalExercises } from './external'
export const challengeById = Object.fromEntries(challenges.map((c) => [c.id, c]))
