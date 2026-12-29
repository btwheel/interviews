import './prism-global'
import 'prismjs/components/prism-java'
import 'prismjs/components/prism-sql'
import 'prismjs/components/prism-bash'
import 'prismjs/components/prism-properties'
import 'prismjs/components/prism-protobuf'
import 'prismjs/components/prism-promql'
import 'prismjs/components/prism-docker'
import 'prismjs/components/prism-ini'

export const langAlias: Record<string, string> = {
  ts: 'tsx', typescript: 'tsx', js: 'jsx', javascript: 'jsx', sh: 'bash', shell: 'bash', yml: 'yaml',
  dockerfile: 'docker', proto: 'protobuf', text: 'plain', txt: 'plain', toml: 'ini', env: 'properties',
}
