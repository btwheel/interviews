import type { Ticket } from '../types'
import { ticketsPart1 } from './tickets.part1'
import { ticketsPart2 } from './tickets.part2'
import { ticketsPart3 } from './tickets.part3'

export const tickets: Ticket[] = [...ticketsPart1, ...ticketsPart2, ...ticketsPart3]
