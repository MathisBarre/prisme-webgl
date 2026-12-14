import type { Profile, Settings } from './contracts.ts'

export const defaults: Settings = { attack: 1.55, floor: -42, interval: 170, decay: 250, gain: 1 }
export const limits: Record<keyof Settings, [number, number, number]> = {
  attack: [1.05, 3, 0.05],
  floor: [-72, -12, 1],
  interval: [60, 500, 5],
  decay: [50, 1200, 10],
  gain: [0, 3, 0.05],
}
export function parseProfile(text: string): Profile {
  let profile: Profile
  try {
    profile = JSON.parse(text)
  } catch {
    throw new Error('JSON illisible.')
  }
  if (profile?.version !== 1 || !profile.settings) throw new Error('Profil Prisme version 1 attendu.')
  if (!Number.isFinite(profile.speed) || profile.speed < 0.25 || profile.speed > 3)
    throw new Error('La vitesse doit être comprise entre 0,25 et 3 ×.')
  const settings = { ...defaults }
  for (const key of Object.keys(defaults) as (keyof Settings)[]) {
    const value = profile.settings[key]
    const [min, max] = limits[key]
    if (!Number.isFinite(value) || value < min || value > max)
      throw new Error(`Réglage « ${key} » hors limites (${min} à ${max}).`)
    settings[key] = value
  }
  return { version: 1, speed: profile.speed, settings }
}
