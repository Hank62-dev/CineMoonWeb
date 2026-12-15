import { createHash, randomBytes } from 'node:crypto'
import { hash, verify } from '@node-rs/argon2'
import type { PasswordHasher, SessionTokens } from '../application/accounts.js'

export const argon2Hasher: PasswordHasher = { hash: (password) => hash(password), verify: (digest, password) => verify(digest, password) }

/** Only the digest is stored, so a leaked database does not hand out live sessions. */
export const randomTokens: SessionTokens = {
  create: () => randomBytes(32).toString('base64url'),
  digest: (token) => createHash('sha256').update(token).digest('hex'),
}
