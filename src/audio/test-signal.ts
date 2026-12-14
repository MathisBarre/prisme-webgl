/**
 * Eight seconds at 120 BPM. Use the same stream path and detector as a capture.
 * The second hit at 5.1 s should fall inside the default lockout.
 */
export function testSignal(t: number): number {
  const phase = t % 8
  if (phase >= 6) return 0
  if (phase >= 2 && phase < 4) {
    const age = phase - 2
    const gate = Math.max(0, Math.min(1, age / 0.012, (1.75 - age) / 0.06))
    return gate * 0.33 * Math.sin(2 * Math.PI * 51 * age)
  }
  const beat = Math.floor(phase * 2)
  const age = phase - beat * 0.5
  const level = beat % 2 === 0 ? 0.85 : beat === 11 ? 0.29 : 0.18
  return level * kick(age) + (beat === 10 && age >= 0.1 ? 0.83 * kick(age - 0.1) : 0)
}

function kick(t: number) {
  // Falling pitch (120 → 54 Hz) plus a very short beater transient.
  const wave = Math.sin(2 * Math.PI * (54 * t + 1.65 * (1 - Math.exp(-40 * t))))
  const click = Math.exp(-170 * t) * Math.sin(2 * Math.PI * 3600 * t)
  return Math.min(1, t * 1000) * (wave * Math.exp(-17 * t) + 0.08 * click)
}
