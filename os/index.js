import os from 'node:os'

const GB = 1024 ** 3

function printOS() {
  console.log('Система:', os.type())
  console.log('Платформа:', os.platform())
  console.log('Имя компьютера:', os.hostname())
  console.log('Домашний каталог:', os.homedir())
  console.log('Свободно памяти:', (os.freemem() / GB).toFixed(2), 'ГБ')

  const network = os.networkInterfaces()
  for (const name in network) {
    const addresses = network[name].map(item => item.address)
    console.log(name, addresses.join(', '))
  }
}

export function checkMemory() {
  return os.freemem() > 4 * GB
}

export function showOS() {
  if (process.env.ROLE === 'admin') {
    printOS()
  } else {
    console.log('Нет доступа к информации об ОС')
  }
}
