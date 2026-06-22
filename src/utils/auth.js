import { getFromStorage, removeFromStorage, saveToStorage } from './storage'

const ACCOUNTS_KEY = 'wc2026_prediction_accounts'
const SESSION_KEY = 'wc2026_prediction_session'

const normalizeUsername = (username) => username.trim().replace(/\s+/g, ' ')

const toPublicAccount = (account) => {
  if (!account) return null

  return {
    id: account.id,
    username: account.username,
    createdAt: account.createdAt,
  }
}

const getRandomHex = (bytes = 16) => {
  const values = new Uint8Array(bytes)
  window.crypto.getRandomValues(values)
  return Array.from(values, (value) => value.toString(16).padStart(2, '0')).join('')
}

const hashPassword = async (password, salt) => {
  const data = new TextEncoder().encode(`${salt}:${password}`)
  const digest = await window.crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest), (value) => value.toString(16).padStart(2, '0')).join('')
}

const getStoredAccounts = () => {
  const accounts = getFromStorage(ACCOUNTS_KEY, [])
  return Array.isArray(accounts) ? accounts : []
}

export const getPredictionAccounts = () =>
  getStoredAccounts().map(toPublicAccount).filter(Boolean)

export const getStoredPredictionSession = () => {
  const session = getFromStorage(SESSION_KEY, null)
  const accounts = getStoredAccounts()
  const account = accounts.find((item) => item.id === session?.userId)

  return toPublicAccount(account)
}

export const createPredictionAccount = async (username, password) => {
  const cleanUsername = normalizeUsername(username)

  if (cleanUsername.length < 2) {
    throw new Error('Use at least 2 characters for the username.')
  }

  if (password.length < 6) {
    throw new Error('Use at least 6 characters for the password.')
  }

  const accounts = getStoredAccounts()
  const exists = accounts.some(
    (account) => account.username.toLowerCase() === cleanUsername.toLowerCase(),
  )

  if (exists) {
    throw new Error('That username already exists.')
  }

  const salt = getRandomHex()
  const account = {
    id: window.crypto.randomUUID ? window.crypto.randomUUID() : `user-${Date.now()}`,
    username: cleanUsername,
    salt,
    passwordHash: await hashPassword(password, salt),
    createdAt: new Date().toISOString(),
  }

  saveToStorage(ACCOUNTS_KEY, [...accounts, account])
  saveToStorage(SESSION_KEY, { userId: account.id })

  return toPublicAccount(account)
}

export const loginPredictionAccount = async (username, password) => {
  const cleanUsername = normalizeUsername(username)
  const accounts = getStoredAccounts()
  const account = accounts.find(
    (item) => item.username.toLowerCase() === cleanUsername.toLowerCase(),
  )

  if (!account) {
    throw new Error('No account found for that username.')
  }

  const passwordHash = await hashPassword(password, account.salt)

  if (passwordHash !== account.passwordHash) {
    throw new Error('Password does not match.')
  }

  saveToStorage(SESSION_KEY, { userId: account.id })
  return toPublicAccount(account)
}

export const logoutPredictionAccount = () => {
  removeFromStorage(SESSION_KEY)
}
