import { all, createUser, run } from './db.mjs'
const [cmd, handle, role = 'contributor'] = process.argv.slice(2)
if (cmd === 'add' && handle && ['contributor', 'editor'].includes(role))
  console.log(`Access token for ${handle} (shown once):\n${createUser(handle, role)}`)
else if (cmd === 'revoke' && handle)
  console.log(
    run('UPDATE users SET token_hash = NULL WHERE handle = ?', handle).changes
      ? `${handle} can no longer sign in`
      : `No user ${handle}`,
  )
else if (cmd === 'list') console.table(all('SELECT handle, role, token_hash IS NOT NULL active, created FROM users'))
else {
  console.error('Usage: npm run user -- add <handle> [contributor|editor] | revoke <handle> | list')
  process.exit(1)
}
