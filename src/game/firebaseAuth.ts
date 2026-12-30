import { loadSave, normalizeSaveData } from './gameData';
import {
  buildOfflineAccess,
  findOfflineBan,
  isOwnerIdentityClient,
  loginGuestAccount,
  registerGuestAccount,
  type GuestAuthSession,
} from './guestAuth';

export const auth = null;

function deriveUsernameFromEmail(email: string): string {
  const raw = email.split('@')[0]?.replace(/[^a-zA-Z0-9_]/g, '_') || 'Player';
  if (raw.length >= 3) return raw.slice(0, 24);
  return `${raw}_acc`.slice(0, 24);
}

export async function firebaseEmailRegister(email: string, pass: string): Promise<GuestAuthSession> {
  const cleanEmail = email.toLowerCase().trim();
  const username = deriveUsernameFromEmail(cleanEmail);
  return await registerGuestAccount(username, pass, cleanEmail);
}

export async function firebaseEmailLogin(email: string, pass: string): Promise<GuestAuthSession> {
  const cleanEmail = email.toLowerCase().trim();
  return await loginGuestAccount(cleanEmail, pass, cleanEmail);
}

export async function firebaseLogoutSession(): Promise<void> {
  // Handled by logoutGuestAccount()
}

export function buildEmailOfflineSession(email: string): GuestAuthSession {
  const cleanEmail = email.toLowerCase().trim();
  const username = deriveUsernameFromEmail(cleanEmail);
  const usernameKey = username.toLowerCase().replace(/[^a-z0-9_]/g, '');
  const isOwner = isOwnerIdentityClient(usernameKey, cleanEmail);

  const save = loadSave(usernameKey);
  const access = buildOfflineAccess(isOwner, usernameKey, cleanEmail);

  const offlineBan = findOfflineBan(usernameKey, cleanEmail);
  if (offlineBan && !isOwner) {
    access.isBanned = true;
    access.banReason = offlineBan.reason || 'Banned by admin';
  }

  return {
    account: {
      username,
      usernameKey,
      isOwner,
      createdAt: Date.now(),
    },
    access,
    save: normalizeSaveData(save),
    offline: true,
  };
}
