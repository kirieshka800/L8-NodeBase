import { fileURLToPath } from 'node:url'
import { loadData } from './modules/load.js'
import { sortStrings } from './modules/sort.js'
import { createFolder, writeFile } from './modules/files.js'

export async function saveUsers() {
  const { data, error } = await loadData('https://jsonplaceholder.typicode.com/users')
  if (error) {
    console.error('Ошибка загрузки пользователей:', error.message)
    process.exitCode = 1
    return
  }

  const users = sortStrings(data, 'name')
  const names = users.map(user => user.name).join('\n')
  const emails = users.map(user => user.email).join('\n')

  await createFolder('users')
  await Promise.all([
    writeFile('users/names.txt', names),
    writeFile('users/emails.txt', emails)
  ])
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await saveUsers()
}
