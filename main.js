import dotenv from 'dotenv'
import { fileURLToPath } from 'node:url'
import { showOS, checkMemory } from './os/index.js'
import { runPasswords } from './passwords.js'
import { listFiles } from './modules/files.js'
import { saveUsers } from './use.js'

const mode = process.argv[2] ?? 'development'
const envFiles = ['.env', '.env.' + mode].map(name => fileURLToPath(new URL(name, import.meta.url)))
const config = dotenv.config({ path: envFiles, override: true, quiet: true })
if (config.error) throw config.error

const { LAST_NAME, FIRST_NAME, GROUP, NUMBER, MODE, ROLE } = process.env
console.log('Фамилия и имя:', LAST_NAME, FIRST_NAME)
console.log('Группа:', GROUP)
console.log('Номер по журналу:', NUMBER)
console.log('Режим работы:', MODE)
console.log('Права доступа:', ROLE)

showOS()
console.log('Больше 4 ГБ свободной памяти:', checkMemory() ? 'да' : 'нет')

await runPasswords()
await saveUsers()

const paths = await listFiles()
console.log(paths.join('\n'))
