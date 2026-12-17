import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { APP_ROOT } from '../lib/appRoot.ts';

const DATA_DIR = path.resolve(APP_ROOT, 'src', 'server', 'data');
const ADMIN_FILE = path.resolve(DATA_DIR, 'admin.json');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

const RUNTIME_SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET?.trim() ||
  crypto.randomBytes(32).toString('hex');

interface StoredAdminCredential {
  salt: string;
  hash: string;
  createdAt: string;
}

export interface AdminAuthStatus {
  configured: boolean;
  requiresSetup: boolean;
  envManaged: boolean;
}

function getEnvPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() ?? '';
}

function safeEqualStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPasswordWithSalt(password: string, salt: string): Buffer {
  return crypto.scryptSync(password, salt, 64);
}

async function readStoredCredential(): Promise<StoredAdminCredential | null> {
  if (!ADMIN_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Caminho de credencial inválido.');
  }
  try {
    const raw = await fs.readFile(ADMIN_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoredAdminCredential>;
    if (
      typeof parsed.salt === 'string' &&
      typeof parsed.hash === 'string' &&
      parsed.salt.length > 0 &&
      parsed.hash.length > 0
    ) {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export class AuthService {
  public async getStatus(): Promise<AdminAuthStatus> {
    if (getEnvPassword().length > 0) {
      return {
        configured: true,
        requiresSetup: false,
        envManaged: true,
      };
    }

    const stored = await readStoredCredential();
    if (stored) {
      return {
        configured: true,
        requiresSetup: false,
        envManaged: false,
      };
    }

    return {
      configured: false,
      requiresSetup: true,
      envManaged: false,
    };
  }

  public async setupPassword(password: string): Promise<string> {
    const cleanPassword = password.trim();
    if (cleanPassword.length < 6) {
      throw new Error('A senha deve ter pelo menos 6 caracteres.');
    }

    if (getEnvPassword().length > 0) {
      throw new Error('A senha de administrador já é gerenciada pelo ambiente.');
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasswordWithSalt(cleanPassword, salt).toString('hex');
    const payload: StoredAdminCredential = {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };

    await fs.mkdir(DATA_DIR, { recursive: true });
    try {
      await fs.writeFile(ADMIN_FILE, JSON.stringify(payload, null, 2), {
        encoding: 'utf-8',
        flag: 'wx',
      });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'EEXIST') {
        throw new Error('A senha do administrador já foi configurada.');
      }
      throw error;
    }

    return this.signSessionToken();
  }

  public async login(password: string): Promise<string | null> {
    const cleanPassword = password.trim();
    if (!cleanPassword) {
      return null;
    }

    const envPassword = getEnvPassword();
    if (envPassword.length > 0) {
      return safeEqualStrings(cleanPassword, envPassword)
        ? this.signSessionToken()
        : null;
    }

    const stored = await readStoredCredential();
    if (!stored) {
      return null;
    }

    const expected = Buffer.from(stored.hash, 'hex');
    const candidate = hashPasswordWithSalt(cleanPassword, stored.salt);
    if (expected.length !== candidate.length) {
      return null;
    }

    return crypto.timingSafeEqual(expected, candidate)
      ? this.signSessionToken()
      : null;
  }

  public signSessionToken(): string {
    const payload = Buffer.from(
      JSON.stringify({
        role: 'admin',
        exp: Date.now() + SESSION_TTL_MS,
      })
    ).toString('base64url');

    const signature = crypto
      .createHmac('sha256', RUNTIME_SESSION_SECRET)
      .update(payload)
      .digest('base64url');

    return `${payload}.${signature}`;
  }

  public verifySessionToken(token: string): boolean {
    const parts = token.split('.');
    if (parts.length !== 2) {
      return false;
    }

    const [payload, signature] = parts;
    if (!payload || !signature) {
      return false;
    }

    const expectedSignature = crypto
      .createHmac('sha256', RUNTIME_SESSION_SECRET)
      .update(payload)
      .digest('base64url');

    if (!safeEqualStrings(signature, expectedSignature)) {
      return false;
    }

    try {
      const decoded = JSON.parse(
        Buffer.from(payload, 'base64url').toString('utf-8')
      ) as { role?: string; exp?: number };

      return (
        decoded.role === 'admin' &&
        typeof decoded.exp === 'number' &&
        decoded.exp > Date.now()
      );
    } catch {
      return false;
    }
  }
}

export const authService = new AuthService();
