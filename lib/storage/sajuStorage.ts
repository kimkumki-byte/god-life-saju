import type { SajuProfile } from '@/types';

const KEY = 'saju_profiles';

export function getProfiles(): SajuProfile[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function getProfile(id: string): SajuProfile | null {
  return getProfiles().find(p => p.id === id) ?? null;
}

export function saveProfile(profile: SajuProfile): void {
  const profiles = getProfiles();
  const idx = profiles.findIndex(p => p.id === profile.id);
  if (idx >= 0) profiles[idx] = profile;
  else profiles.unshift(profile);
  localStorage.setItem(KEY, JSON.stringify(profiles));
}

export function deleteProfile(id: string): void {
  const profiles = getProfiles().filter(p => p.id !== id);
  localStorage.setItem(KEY, JSON.stringify(profiles));
  localStorage.removeItem(`saju_reading_${id}`);
}

export function getCachedReading(id: string): object | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(`saju_reading_${id}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setCachedReading(id: string, data: object): void {
  localStorage.setItem(`saju_reading_${id}`, JSON.stringify(data));
}
