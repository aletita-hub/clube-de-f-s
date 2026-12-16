export interface Registration {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export type RegistrationInput = Omit<Registration, 'id'>;

interface StoredRegistration extends RegistrationInput {
  id: string;
  passwordHash?: string;
  passwordSalt?: string;
}

interface StoredRegistrationInput extends RegistrationInput {
  id?: string;
  passwordHash?: string;
  passwordSalt?: string;
}

const STORAGE_KEY = 'registrations';
const SESSION_KEY = 'demo-registration-id';
const PBKDF2_ITERATIONS = 210_000;

export class DuplicateEmailError extends Error {
  constructor() {
    super('Já existe um cadastro com este e-mail.');
    this.name = 'DuplicateEmailError';
  }
}

export class WeakPasswordError extends Error {
  constructor() {
    super('A senha deve ter pelo menos 8 caracteres.');
    this.name = 'WeakPasswordError';
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function isStoredRegistration(value: unknown): value is StoredRegistrationInput {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const registration = value as Record<string, unknown>;
  const hasNoCredentials = registration.passwordHash === undefined && registration.passwordSalt === undefined;
  const hasCredentials =
    typeof registration.passwordHash === 'string' &&
    /^[\da-f]{64}$/i.test(registration.passwordHash) &&
    typeof registration.passwordSalt === 'string' &&
    /^[\da-f]{32}$/i.test(registration.passwordSalt);

  return (
    typeof registration.name === 'string' &&
    typeof registration.email === 'string' &&
    typeof registration.phone === 'string' &&
    (registration.id === undefined || typeof registration.id === 'string') &&
    (hasNoCredentials || hasCredentials)
  );
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function fromHex(value: string): Uint8Array {
  return new Uint8Array(value.match(/.{2}/g)?.map((byte) => Number.parseInt(byte, 16)) ?? []);
}

function createId(): string {
  return toHex(globalThis.crypto.getRandomValues(new Uint8Array(16)));
}

function readStoredRegistrations(): StoredRegistration[] {
  const storedRegistrations = window.localStorage.getItem(STORAGE_KEY);
  if (storedRegistrations === null) {
    return [];
  }

  const parsed: unknown = JSON.parse(storedRegistrations);
  if (!Array.isArray(parsed) || !parsed.every(isStoredRegistration)) {
    throw new Error('Os dados de cadastro armazenados são inválidos.');
  }

  return parsed.map((registration, index) => ({
    id: registration.id ?? `legacy-${index}-${normalizeEmail(registration.email)}`,
    name: registration.name,
    email: registration.email,
    phone: registration.phone,
    ...(registration.passwordHash ? { passwordHash: registration.passwordHash } : {}),
    ...(registration.passwordSalt ? { passwordSalt: registration.passwordSalt } : {}),
  }));
}

function writeStoredRegistrations(registrations: StoredRegistration[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(registrations));
}

function toPublicRegistration(registration: StoredRegistration): Registration {
  return {
    id: registration.id,
    name: registration.name,
    email: registration.email,
    phone: registration.phone,
  };
}

async function hashPassword(password: string, salt: Uint8Array): Promise<string> {
  if (!globalThis.crypto.subtle) {
    throw new Error('A criptografia do navegador não está disponível neste contexto.');
  }

  const saltBuffer = new ArrayBuffer(salt.byteLength);
  new Uint8Array(saltBuffer).set(salt);
  const key = await globalThis.crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const derivedBits = await globalThis.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: saltBuffer,
      iterations: PBKDF2_ITERATIONS,
    },
    key,
    256,
  );

  return toHex(new Uint8Array(derivedBits));
}

function hashesMatch(first: string, second: string): boolean {
  if (first.length !== second.length) {
    return false;
  }

  let difference = 0;
  for (let index = 0; index < first.length; index += 1) {
    difference |= first.charCodeAt(index) ^ second.charCodeAt(index);
  }
  return difference === 0;
}

export function getRegistrations(): Registration[] {
  return readStoredRegistrations().map(toPublicRegistration);
}

export async function saveRegistration(registration: RegistrationInput, password: string): Promise<Registration> {
  const normalizedRegistration = {
    name: registration.name.trim(),
    email: normalizeEmail(registration.email),
    phone: registration.phone.trim(),
  };

  if (!normalizedRegistration.name || !normalizedRegistration.email || !normalizedRegistration.phone) {
    throw new Error('Preencha todos os campos do cadastro.');
  }
  if (password.length < 8) {
    throw new WeakPasswordError();
  }

  const registrations = readStoredRegistrations();
  const existingIndex = registrations.findIndex(
    (saved) => normalizeEmail(saved.email) === normalizedRegistration.email,
  );
  if (existingIndex >= 0) {
    const existing = registrations[existingIndex];
    if (existing.passwordHash || existing.passwordSalt) {
      throw new DuplicateEmailError();
    }

    const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
    const passwordSalt = toHex(salt);
    const passwordHash = await hashPassword(password, salt);
    const upgradedRegistration: StoredRegistration = {
      ...existing,
      ...normalizedRegistration,
      passwordSalt,
      passwordHash,
    };
    registrations[existingIndex] = upgradedRegistration;
    writeStoredRegistrations(registrations);
    return toPublicRegistration(upgradedRegistration);
  }

  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const savedRegistration: StoredRegistration = {
    id: createId(),
    ...normalizedRegistration,
    passwordSalt: toHex(salt),
    passwordHash: await hashPassword(password, salt),
  };
  writeStoredRegistrations([...registrations, savedRegistration]);
  return toPublicRegistration(savedRegistration);
}

export async function authenticateRegistration(email: string, password: string): Promise<Registration | null> {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail || !password) {
    return null;
  }

  const registration = readStoredRegistrations().find((saved) => normalizeEmail(saved.email) === normalizedEmail);
  if (!registration?.passwordHash || !registration.passwordSalt) {
    return null;
  }

  const candidateHash = await hashPassword(password, fromHex(registration.passwordSalt));
  return hashesMatch(candidateHash, registration.passwordHash) ? toPublicRegistration(registration) : null;
}

export function updateRegistration(id: string, updates: RegistrationInput): Registration[] {
  const registrations = readStoredRegistrations();
  const registrationIndex = registrations.findIndex((registration) => registration.id === id);
  if (registrationIndex < 0) {
    throw new Error('O cadastro não foi encontrado.');
  }

  const updatedRegistration = {
    ...updates,
    name: updates.name.trim(),
    email: normalizeEmail(updates.email),
    phone: updates.phone.trim(),
  };
  if (!updatedRegistration.name || !updatedRegistration.email || !updatedRegistration.phone) {
    throw new Error('Preencha todos os campos do cadastro.');
  }
  if (
    registrations.some(
      (registration, index) =>
        index !== registrationIndex && normalizeEmail(registration.email) === updatedRegistration.email,
    )
  ) {
    throw new DuplicateEmailError();
  }

  registrations[registrationIndex] = {
    ...registrations[registrationIndex],
    ...updatedRegistration,
  };
  writeStoredRegistrations(registrations);
  return registrations.map(toPublicRegistration);
}

export function deleteRegistration(id: string): Registration[] {
  const registrations = readStoredRegistrations();
  const remainingRegistrations = registrations.filter((registration) => registration.id !== id);
  if (remainingRegistrations.length === registrations.length) {
    throw new Error('O cadastro não foi encontrado.');
  }

  writeStoredRegistrations(remainingRegistrations);
  return remainingRegistrations.map(toPublicRegistration);
}

export function clearRegistrations(): void {
  window.localStorage.removeItem(STORAGE_KEY);
}

export function startDemoSession(registration: Registration): void {
  window.sessionStorage.setItem(SESSION_KEY, registration.id);
}

export function getDemoSession(): Registration | null {
  const registrationId = window.sessionStorage.getItem(SESSION_KEY);
  if (!registrationId) {
    return null;
  }

  return getRegistrations().find((registration) => registration.id === registrationId) ?? null;
}

export function endDemoSession(): void {
  window.sessionStorage.removeItem(SESSION_KEY);
}
