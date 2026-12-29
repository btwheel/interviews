import type { GlossaryTerm } from '../types'
import { glossaryPart1 } from './glossary.part1'
import { glossaryPart2 } from './glossary.part2'
import { glossaryPart3 } from './glossary.part3'
import { glossaryPart4 } from './glossary.part4'

export const glossary: GlossaryTerm[] = [...glossaryPart1, ...glossaryPart2, ...glossaryPart3, ...glossaryPart4]
