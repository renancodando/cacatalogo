// Scalable CSS still lifes. Coordinates are in em on a 700 or 320 unit stage.
// A deterministic sequence keeps individual petals irregular across re-renders.
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')
const variation = (i) => Math.sin(i * 97.371) * 0.5 + 0.5
const at = (x, y, d, a = 0) =>
  `left:${x}em;top:${y}em;width:${d}em;height:${d}em;transform:translate(-50%,-50%) rotate(${a}deg)`
function bloom(name, x, y, d, angle, tilt = 1) {
  const [kind, color] = name.split(' ')
  const large = d > 100
  let petals
  if (kind === 'rose') {
    const count = large ? 24 : 15
    petals = repeat(count, (i) => {
      const radius = 1 - (0.956 * i) / count
      const rotation = i * (large ? 78 : 103) + i * i * 0.47 + variation(x + i) * 30
      return `<b style="transform:rotate(${rotation.toFixed(1)}deg) scale(${(radius * (0.88 + variation(i + x) * 0.23)).toFixed(3)},${radius.toFixed(3)})"></b>`
    })
  } else if (kind === 'tulip') {
    petals = '<b></b><b></b><b></b><b></b>'
  } else {
    const n = kind === 'daisy' ? 22 : kind === 'mum' ? (large ? 58 : 29) : 10
    petals = repeat(n, (i) => {
      const s = kind === 'mum' ? 1 - (i / n) * 0.79 : 1 - variation(i + y) * 0.17
      const a = kind === 'mum' ? i * 137.51 : (i * 360) / n
      return `<b style="transform:rotate(${(a + variation(i + x) * 6).toFixed(1)}deg) scale(${s.toFixed(2)})"></b>`
    })
    const pollen =
      kind === 'silk' && large
        ? repeat(
            38,
            (i) =>
              `<i style="transform:rotate(${i * 9.47}deg) scaleY(${(0.68 + variation(i) * 0.35).toFixed(2)})"></i>`,
          )
        : ''
    petals += '<u>' + pollen + '</u>'
  }
  if (
    large &&
    (color === 'blush' ||
      (color === 'berry' && kind === 'rose') ||
      (color === 'ivory' && kind === 'rose'))
  ) {
    const drops =
      color === 'blush'
        ? [
            [22, 32, 7],
            [25, 34, 3],
            [29, 18, 3],
            [68, 63, 10],
            [70, 59, 4],
            [62, 70, 3],
            [13, 62, 5],
            [53, 9, 4],
            [32, 78, 4],
          ]
        : [
            [17, 42, 6],
            [23, 44, 3],
            [77, 48, 5],
            [53, 83, 4],
          ]
    petals += drops
      .map(
        ([left, top, size]) =>
          `<i class="dew" style="left:${left}%;top:${top}%;width:${size}em;height:${size * 0.92}em;transform:rotate(${-angle}deg)"></i>`,
      )
      .join('')
  }
  return `<div class="bloom ${kind} ${color}" style="${at(x, y, d, angle)} scaleY(${tilt})">${petals}</div>`
}
const leaf = (x, y, h, a, w = 0.42) =>
  `<i class="leaf" style="left:${x}em;top:${y}em;width:${(w * h).toFixed(1)}em;height:${h}em;transform:translate(-50%,-100%) rotate(${a}deg)"></i>`
// Branches share a stem and alternating pairs of eucalyptus leaves or buds.
function branch(x, y, h, a, buds = false) {
  return `<div class="sprig ${buds ? 'buds' : ''}" style="left:${((x * 100) / h).toFixed(2)}em;top:${((y * 100) / h).toFixed(2)}em;font-size:${(h / 100).toFixed(2)}em;transform:rotate(${a}deg)">${repeat(buds ? 6 : 8, (i) => `<i style="bottom:${i * 11 + 10}%;transform:rotate(${(i % 2 ? -1 : 1) * (66 - i * 4)}deg) scale(${1 - i * 0.05})"></i>`)}</div>`
}
const leaves = (points) => points.map((p) => leaf(...p)).join('')
const blooms = (points) => points.map((p) => bloom(...p)).join('')
export function garden() {
  return (
    '<div class="art landscape"><div class="bouquet">' +
    '<i class="mass"></i>' +
    branch(423, 273, 297, -23) +
    branch(440, 272, 290, 36) +
    branch(421, 280, 282, 71) +
    leaves([
      [395, 329, 316, 14],
      [424, 333, 276, 60],
      [351, 264, 229, -52],
      [390, 341, 232, 69],
      [259, 332, 177, -76],
      [510, 308, 207, 39],
      [584, 349, 226, 70],
      [620, 387, 173, 103],
      [345, 379, 227, -22],
      [359, 393, 282, -39],
      [242, 393, 136, -9],
      [319, 364, 218, -82],
      [391, 405, 150, 115],
    ]) +
    branch(236, 388, 215, -61) +
    branch(286, 224, 224, -43, true) +
    branch(255, 239, 192, -36) +
    branch(565, 241, 224, 42, true) +
    branch(383, 270, 165, -31) +
    blooms([
      ['rose wine', 561, 115, 179, 24, 0.85],
      ['rose cream', 344, 145, 163, -30, 0.85],
      ['mum berry', 441, 102, 188, -6, 0.81],
      ['rose wine', 698, 255, 217, 19],
      ['rose apricot', 503, 336, 253, 2],
      ['rose ivory', 587, 224, 198, 28, 0.95],
      ['silk ivory', 226, 209, 169, -30, 0.86],
      ['rose berry', 211, 353, 222, -35, 0.9],
      ['rose cream', 296, 467, 212, -21],
    ]) +
    branch(432, 301, 168, 26, true) +
    bloom('rose blush', 377, 272, 258, 32, 0.95) +
    branch(294, 498, 150, -34, true) +
    branch(266, 486, 192, -64) +
    branch(196, 464, 155, -39, true) +
    leaves([
      [437, 484, 183, 38],
      [447, 484, 172, 66],
      [447, 463, 127, -27],
      [584, 471, 196, 60],
      [413, 511, 121, -60],
    ]) +
    branch(418, 521, 173, -9) +
    bloom('silk ivory', 548, 407, 197, 11, 0.89) +
    bloom('mum berry', 694, 448, 222, 5, 0.85) +
    branch(654, 457, 153, 5, true) +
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
