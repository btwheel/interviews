import { scan } from './fresh.mjs'
console.log(JSON.stringify(await scan(), null, 2))
