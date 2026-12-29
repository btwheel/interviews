import { runTests } from './exec'

self.onmessage = async (e) => self.postMessage(await runTests(e.data.source, e.data.exports, e.data.tests))
