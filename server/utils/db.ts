import fs from 'fs'
import path from 'path'

const dbPath = path.join(process.cwd(), 'data')

// Upewnij się że folder data istnieje
if (!fs.existsSync(dbPath)) {
  fs.mkdirSync(dbPath, { recursive: true })
}

const usersFile = path.join(dbPath, 'users.json')

// Inicjalizuj plik jeśli nie istnieje
if (!fs.existsSync(usersFile)) {
  fs.writeFileSync(usersFile, JSON.stringify([]))
}

export interface User {
  id: number
  login: string
  email: string
  password: string
  createdAt: string
  updatedAt: string
  favourites: { pokemonId: number }[]
  teams: { id: number; name?: string; pokemons: number[] }[]
}

export function readUsers(): User[] {
  try {
    const data = fs.readFileSync(usersFile, 'utf-8')
    return JSON.parse(data)
  } catch (error) {
    console.error('Error reading users:', error)
    return []
  }
}

export function writeUsers(users: User[]): void {
  try {
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2))
  } catch (error) {
    console.error('Error writing users:', error)
  }
}

export function findUserByLoginOrEmail(loginOrEmail: string): User | undefined {
  const users = readUsers()
  return users.find(user => 
    user.login === loginOrEmail || user.email === loginOrEmail
  )
}

export function findUserById(id: number): User | undefined {
  const users = readUsers()
  return users.find(user => user.id === id)
}

export function createUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt' | 'favourites' | 'teams'>): User {
  const users = readUsers()
  const newUser: User = {
    id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
    ...userData,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    favourites: [],
    teams: []
  }
  
  users.push(newUser)
  writeUsers(users)
  return newUser
}