// Scalable CSS still lifes. Coordinates are in em on a 700 or 320 unit stage.
// A deterministic sequence keeps individual petals irregular across re-renders.
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')
const variation = (i) => Math.sin(i * 97.371) * 0.5 + 0.5
function bloom(name, x, y, d, angle, tilt = 1) {
  const [kind, color] = name.split(' ')
  let petals
  if (kind === 'rose') {
    const count = 15
    petals = repeat(count, (i) => {
      const radius = 1 - (0.956 * i) / count
      const rotation = i * 103 + i * i * 0.47 + variation(x + i) * 30
      return `<b style="transform:rotate(${rotation.toFixed(1)}deg) scale(${(radius * (0.88 + variation(i + x) * 0.23)).toFixed(3)},${radius.toFixed(3)})"></b>`
    })
  } else if (kind === 'tulip') {
    petals = '<b></b><b></b><b></b><b></b>'
  } else {
    const n = kind === 'daisy' ? 22 : kind === 'mum' ? 29 : 10
    petals = repeat(n, (i) => {
      const s = kind === 'mum' ? 1 - (i / n) * 0.79 : 1 - variation(i + y) * 0.17
      const a = kind === 'mum' ? i * 137.51 : (i * 360) / n
      return `<b style="transform:rotate(${(a + variation(i + x) * 6).toFixed(1)}deg) scale(${s.toFixed(2)})"></b>`
    })
    petals += '<u></u>'
  }
  return `<div class="bloom ${kind} ${color}" style="left:${x}em;top:${y}em;width:${d}em;height:${d}em;transform:translate(-50%,-50%) rotate(${angle}deg) scaleY(${tilt})">${petals}</div>`
}
const leaf = (x, y, h, a, w = 0.42) =>
  `<i class="leaf" style="left:${x}em;top:${y}em;width:${(w * h).toFixed(1)}em;height:${h}em;transform:translate(-50%,-100%) rotate(${a}deg)"></i>`
// Branches share a stem and alternating pairs of eucalyptus leaves or buds.
function branch(x, y, h, a, buds = false) {
  return `<div class="sprig ${buds ? 'buds' : ''}" style="left:${((x * 100) / h).toFixed(2)}em;top:${((y * 100) / h).toFixed(2)}em;font-size:${(h / 100).toFixed(2)}em;transform:rotate(${a}deg)">${repeat(buds ? 6 : 8, (i) => `<i style="bottom:${i * 11 + 10}%;transform:rotate(${(i % 2 ? -1 : 1) * (66 - i * 4)}deg) scale(${1 - i * 0.05})"></i>`)}</div>`
}
const leaves = (points) => points.map((p) => leaf(...p)).join('')
// One large peony. Build rings from the far petals toward the lens.
// Coordinates use a 600-unit square, centered on the flower's receptacle.
function whorl(n, offset, radius, width, phase = 0) {
  return repeat(n, (i) => {
    const v = variation(i + offset)
    const angle = offset + (360 * i) / n + v * 21
    const length = radius * (0.86 + 0.25 * variation(i + phase + 1))
    const breadth = width * (0.82 + 0.29 * variation(i + phase + 2))
    const light = Math.cos(((angle + 45) * Math.PI) / 180)
    return `<b class="corolla" style="--turn:${angle.toFixed(1)}deg;--length:${length.toFixed(1)}em;--span:${breadth.toFixed(1)}em;--shade:${(0.24 - 0.24 * light).toFixed(2)}"></b>`
  })
}
function peony() {
  const pollen = repeat(
    43,
    (i) =>
      `<i style="transform:rotate(${i * 137.51}deg) scaleY(${(0.27 + 0.73 * variation(i + 1)).toFixed(2)})"></i>`,
  )
  const dew = [
    [22, 34, 12],
    [24, 33, 4],
    [19, 41, 3],
    [33, 19, 5],
    [31, 20, 3],
    [75, 31, 9],
    [73, 34, 4],
    [78, 29, 3],
    [70, 65, 8],
    [72, 65, 3],
    [32, 68, 13],
    [31, 65, 4],
    [27, 72, 5],
    [37, 83, 6],
    [47, 29, 4],
    [72, 45, 3],
    [26, 79, 5],
    [80, 53, 7],
    [10, 29, 7],
    [10, 31, 3],
  ]
  const drops = dew
    .map(
      ([x, y, d]) => `<i class="dew" style="left:${x}%;top:${y}%;width:${d}em;height:${d * 0.9}em"></i>`,
    )
    .join('')
  return (
    '<div class="peony"><div class="guard">' +
    whorl(10, 8, 317, 267) +
    '</div>' +
    '<div class="mantle">' +
    whorl(11, 32, 238, 189, 7) +
    '</div>' +
    '<div class="ruff">' +
    whorl(10, 14, 161, 123, 13) +
    '</div>' +
    '<div class="pollen">' +
    pollen +
    '<u></u><u></u><u></u></div>' +
    drops +
    '</div>'
  )
}
export function garden() {
  return (
    '<div class="art landscape"><div class="bouquet">' +
    leaves([
      [330, 362, 355, -36, 0.26],
      [374, 365, 418, 39, 0.27],
      [370, 390, 387, -76, 0.23],
      [413, 331, 398, 79, 0.32],
      [484, 345, 356, 107, 0.41],
      [339, 554, 262, -58, 0.26],
    ]) +
    peony() +
    '</div><i class="drift"></i><i class="drift second"></i><i class="drift third"></i></div>'
  )
}
export const styles = [
  'Rosas rubi',
  'Margaridas',
  'Tulipas',
  'Flores do campo',
  'Rosas claras',
  'Pôr do sol',
  'Jardim lilás',
  'Primavera',
]
const palettes = [
  ['rose wine', 'rose berry', 'rose wine'],
  ['daisy ivory', 'daisy ivory', 'daisy ivory'],
  ['tulip berry', 'tulip blush', 'tulip apricot'],
  ['mum violet', 'daisy gold', 'silk ivory'],
  ['rose blush', 'rose cream', 'rose apricot'],
  ['rose orange', 'mum gold', 'rose berry'],
  ['mum violet', 'rose blush', 'silk ivory'],
  ['mum berry', 'rose apricot', 'silk ivory'],
]
export function productArt(style, category) {
  const vase = category === 'Arranjos' || category === 'Vasos'
  const tulip = style === 2
  const points = tulip
    ? [
        [100, 80, 62, -26],
        [146, 66, 64, -7],
        [202, 71, 61, 20],
        [228, 120, 62, 25],
        [169, 108, 67, 6],
        [71, 126, 65, -31],
        [117, 128, 68, -19],
        [196, 142, 65, 10],
      ]
    : [
        [106, 90, 78, -31],
        [159, 69, 78, 13],
        [220, 88, 80, 39],
        [75, 132, 72, -41],
        [232, 139, 74, 25],
        [170, 115, 91, 15],
        [118, 143, 83, -13],
        [188, 166, 76, 4],
      ]
  const flowers = points
    .map(([x, y, d, a], i) => bloom(palettes[style][i % 3], x, y, d, a, i < 3 ? 0.77 : 0.93))
    .join('')
  return (
    `<div class="art bunch palette${style}" aria-hidden="true"><i class="shade"></i>` +
    (vase ? '' : '<i class="paper"></i>') +
    '<i class="greenery"></i>' +
    branch(147, 155, 115, -50) +
    branch(198, 168, 125, 43) +
    leaves([
      [122, 174, 117, -48],
      [131, 161, 112, -11],
      [163, 164, 133, 17],
      [183, 182, 126, 38],
      [136, 154, 101, -31],
      [171, 170, 136, -13],
      [147, 165, 128, -71],
      [209, 163, 79, 68],
      [129, 189, 99, -66],
      [191, 191, 111, 58],
    ]) +
    (tulip
      ? leaves([
          [128, 205, 162, -33, 0.15],
          [150, 205, 185, -13, 0.12],
          [170, 199, 182, 24, 0.13],
        ])
      : '') +
    flowers +
    (tulip
      ? leaves([
          [141, 213, 120, -31, 0.16],
          [175, 207, 134, 24, 0.14],
        ])
      : branch(81, 171, 64, -25, true) +
        branch(210, 187, 76, 18, true) +
        branch(157, 188, 52, -18, true)) +
    (vase
      ? `<i class="vase ${category === 'Vasos' ? 'tall' : ''}"></i>`
      : '<i class="paper front"></i><i class="tails"></i><i class="ribbon"></i><i class="knot"></i>') +
    '</div>'
  )
}
