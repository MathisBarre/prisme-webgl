import type { Act } from './inside.ts'
// Modules use their own coordinates so even the innermost world keeps full precision.
import { orbit } from './orbit.ts'
import { ocean } from './ocean.ts'
import { forest } from './forest.ts'
import { city } from './city.ts'
import { sky } from './sky.ts'
import { drop } from './drop.ts'

export const acts: Act[] = [orbit, ocean, forest, city, sky, drop]
