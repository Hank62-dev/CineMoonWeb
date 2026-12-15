import { createHash, randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from 'node:crypto'
import { promisify } from 'node:util'
import type { PasswordHasher, SessionTokens } from '../application/accounts.js'

const derive = promisify<string, Buffer, number, ScryptOptions, Buffer>(scrypt)
/** One of the settings OWASP recommends for scrypt. It uses 32 MB per password. */
const COST = { N: 2 ** 15, r: 8, p: 3 }
const KEY_BYTES = 32
const key = (password: string, salt: Buffer, { N, r, p }: typeof COST) => derive(password.normalize('NFKC'), salt, KEY_BYTES, { N, r, p, maxmem: 256 * N * r })

/** Digests look like scrypt$N$r$p$salt$key, so the cost can be raised later without locking anyone out. */
export const scryptHasher: PasswordHasher = {
  hash: async (password) => {
    const salt = randomBytes(16)
    return ['scrypt', COST.N, COST.r, COST.p, salt.toString('base64url'), (await key(password, salt, COST)).toString('base64url')].join('$')
  },
  verify: async (digest, password) => {
    const [scheme, N, r, p, salt, expected] = digest.split('$')
    if (scheme !== 'scrypt' || !salt || !expected) return false
    const stored = Buffer.from(expected, 'base64url')
    const actual = await key(password, Buffer.from(salt, 'base64url'), { N: Number(N), r: Number(r), p: Number(p) })
    return stored.length === actual.length && timingSafeEqual(stored, actual)
  },
}

/** Only the digest is stored, so a leaked database does not hand out live sessions. */
export const randomTokens: SessionTokens = {
  create: () => randomBytes(32).toString('base64url'),
  digest: (token) => createHash('sha256').update(token).digest('hex'),
}
