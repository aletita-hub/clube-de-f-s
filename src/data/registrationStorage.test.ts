import { webcrypto } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import {
  authenticateRegistration,
  clearRegistrations,
  deleteRegistration,
  DuplicateEmailError,
  endDemoSession,
  getDemoSession,
  getRegistrations,
  saveRegistration,
  startDemoSession,
  updateRegistration,
} from './registrationStorage';

describe('registration storage', () => {
  beforeEach(() => {
    vi.stubGlobal('crypto', webcrypto);
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('persists public registration data without storing the password', async () => {
    const registration = await saveRegistration(
      { name: ' Ana ', email: 'ANA@example.com', phone: '1111' },
      'demo-password-123',
    );

    expect(getRegistrations()).toEqual([registration]);
    expect(registration).toMatchObject({
      name: 'Ana',
      email: 'ana@example.com',
      phone: '1111',
    });

    const stored = window.localStorage.getItem('registrations') ?? '';
    expect(stored).not.toContain('demo-password-123');
    expect(JSON.parse(stored)[0].passwordHash).toHaveLength(64);
  });

  test('authenticates with the correct password only', async () => {
    const registration = await saveRegistration(
      { name: 'Ana', email: 'ana@example.com', phone: '1111' },
      'demo-password-123',
    );

    await expect(authenticateRegistration(' ANA@example.com ', 'demo-password-123')).resolves.toEqual(registration);
    await expect(authenticateRegistration('ana@example.com', 'incorrect-password')).resolves.toBeNull();
  });

  test('rejects duplicate emails without regard to case', async () => {
    await saveRegistration({ name: 'Ana', email: 'ana@example.com', phone: '1111' }, 'demo-password-123');

    await expect(
      saveRegistration({ name: 'Outra Ana', email: 'ANA@example.com', phone: '2222' }, 'another-password'),
    ).rejects.toBeInstanceOf(DuplicateEmailError);
  });

  test('requires a minimum password length', async () => {
    await expect(saveRegistration({ name: 'Ana', email: 'ana@example.com', phone: '1111' }, 'short')).rejects.toThrow(
      'A senha deve ter pelo menos 8 caracteres.',
    );
  });

  test('adds credentials to existing legacy registrations without duplicating them', async () => {
    window.localStorage.setItem(
      'registrations',
      JSON.stringify([{ name: 'Ana', email: 'ana@example.com', phone: '1111' }]),
    );

    await saveRegistration({ name: 'Ana', email: 'ana@example.com', phone: '1111' }, 'demo-password-123');

    expect(getRegistrations()).toHaveLength(1);
    await expect(authenticateRegistration('ana@example.com', 'demo-password-123')).resolves.toMatchObject({
      name: 'Ana',
    });
  });

  test('reports invalid stored data instead of treating it as an empty list', () => {
    window.localStorage.setItem('registrations', '{invalid json');

    expect(() => getRegistrations()).toThrow();
  });

  test('updates and deletes one registration', async () => {
    const registration = await saveRegistration(
      { name: 'Ana', email: 'ana@example.com', phone: '1111' },
      'demo-password-123',
    );

    const updated = updateRegistration(registration.id, {
      name: 'Ana Souza',
      email: 'ana.souza@example.com',
      phone: '3333',
    });
    expect(updated[0]).toMatchObject({
      name: 'Ana Souza',
      email: 'ana.souza@example.com',
      phone: '3333',
    });

    expect(deleteRegistration(registration.id)).toEqual([]);
    expect(getRegistrations()).toEqual([]);
  });

  test('prevents updating an email to one already used by another registration', async () => {
    const first = await saveRegistration({ name: 'Ana', email: 'ana@example.com', phone: '1111' }, 'demo-password-123');
    const second = await saveRegistration(
      { name: 'Bia', email: 'bia@example.com', phone: '2222' },
      'another-password-123',
    );

    expect(() =>
      updateRegistration(first.id, {
        name: first.name,
        email: second.email,
        phone: first.phone,
      }),
    ).toThrow(DuplicateEmailError);
  });

  test('keeps sessions for the tab and clears them when registrations are removed', async () => {
    const registration = await saveRegistration(
      { name: 'Ana', email: 'ana@example.com', phone: '1111' },
      'demo-password-123',
    );
    startDemoSession(registration);

    expect(getDemoSession()).toEqual(registration);

    endDemoSession();
    expect(getDemoSession()).toBeNull();

    startDemoSession(registration);
    clearRegistrations();
    expect(getDemoSession()).toBeNull();
  });
});
