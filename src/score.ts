import { acts } from './world/acts.ts'
// Neighbours share physical space and a palette. Distances are independent of time.
type Material = 'silk' | 'dust' | 'foil' | 'garden' | 'cells' | 'loom' | 'inside'
function chapter(name: string, material: Material, mode: number, ink: string, cold: string, warm: string) {
  const palette = [ink, cold, warm].flatMap((hex) =>
    [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255),
  )
  return { name, material, mode, palette }
}
const c = chapter
export const score = [
  c('Le premier frisson', 'silk', 0, '090529', '06efeb', 'ff217c'),
  c('Le nœud impossible', 'silk', 1, '190531', '9440ff', 'ff7317'),
  c('Poussière de papillon', 'dust', 0, '060939', '07edff', 'ff4487'),
  c('La haute mer', 'loom', 0, '02182a', '32ffac', '6747ff'),
  c('Les fontaines inverses', 'silk', 2, '16062c', 'b558ff', 'ff9328'),
  c('Dans la pupille', 'cells', 0, '291034', 'ff499c', '52ffcb'),
  c('La graine', 'garden', 0, '090825', '1bf7ef', 'ff4346'),
  c('Sous la corolle', 'garden', 1, '21062c', 'a34bff', 'ff851d'),
  c('Le récif de verre', 'garden', 2, '031d28', '11eeff', 'cf69ff'),
  c('Les voiles', 'garden', 3, '090720', '25a3ff', 'ff4579'),
  c('Les plumes du courant', 'silk', 3, '090826', 'aded19', '04f0db'),
  c('Mercure liquide', 'foil', 0, '021b38', '0efffb', 'ff6d13'),
  c('Les méduses de minuit', 'cells', 3, '0e052c', '29ceff', 'ff27aa'),
  c('La forêt de spores', 'dust', 1, '230822', 'fc316a', 'ffd72d'),
  c('Les horloges vivantes', 'cells', 2, '011d25', '4fffc3', 'fa4d67'),
  c('Une planète en vinyle', 'loom', 2, '16042b', 'ff6e2b', 'a956ff'),
  c('Les orbites rebelles', 'silk', 4, '120229', 'e340ff', 'ffbd12'),
  c('Le cœur de la foudre', 'dust', 2, '230418', 'ff4029', 'ffe42e'),
  c('Failles de lumière', 'foil', 1, '0e0836', '1769ff', 'ff2369'),
  c('Les marches du vertige', 'loom', 1, '071937', '0cebbb', 'ff2e99'),
  c('La ville de papier', 'loom', 3, '210c2e', 'ffc428', 'ff2268'),
  c('La harpe élastique', 'silk', 5, '0b052f', '0bcdff', 'bc3cff'),
  c('Les larmes de lave', 'foil', 2, '22032f', 'ff2368', 'ffa00c'),
  c('À contre-sang', 'cells', 1, '2b061c', 'ff4728', '5eeeff'),
  c('L’orage magnétique', 'silk', 6, '0e0429', '1dd8ff', 'ff42c6'),
  c('La nuée', 'dust', 3, '001532', '1ef5d4', 'fdc717'),
  c('Les cerfs-volants', 'foil', 3, '12092e', 'ff327c', '05dbff'),
  c('Le ciel se déplie', 'silk', 7, '010f25', '1dff81', 'ab36ff'),
  c('L’alphabet du vent', 'silk', 8, '1b0524', 'ff5032', 'ffcd14'),
  c('La mémoire de la graine', 'silk', 9, '0a052a', '2c9aff', 'ff468b'),
  ...acts.flatMap((act, i) =>
    act.chapters.map(([name, ink, cold, warm]) => c(name, 'inside', i, ink, cold, warm)),
  ),
].map((s, i) => ({ ...s, time: i * 24, distance: [360, 398, 456, 526][i - 6] ?? i * 60 }))

// Camera and renderer must translate a world by exactly the same distance.
export const nestedWorlds = acts.map((act, i) => {
  const first = score.find((s) => s.material === 'inside' && s.mode === i)!
  return { act, start: first.time, offset: first.distance }
})
