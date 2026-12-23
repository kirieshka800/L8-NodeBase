import bcrypt from 'bcrypt'

async function hashPassword(number) {
  const password = 'Test_' + number + '_node'
  const label = 'Пароль ' + number
  console.time(label)
  await bcrypt.hash(password, 10)
  console.timeEnd(label)
}

export async function runPasswords() {
  const tasks = []
  for (let i = 1; i <= 13; i++) {
    tasks.push(hashPassword(i))
  }
  await Promise.all(tasks)
  console.log('Часть паролей обрабатывается дольше, так как в замер входит ожидание свободного потока.')
}
