// Each illustration uses its own coordinate system in em, scaled by its container.
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const place = (x, y, size, angle = 0) =>
  `left:${x}em;top:${y}em;width:${size}em;height:${size}em;transform:translate(-50%,-50%) rotate(${angle}deg)`
const petals = { poppy: 6, daisy: 13, cosmos: 8, tulip: 3, rose: 9 }
function flower(type, color, x, y, size, a = 0) {
  const n = petals[type]
  const rays = type === 'poppy' ? repeat(20, (i) => `<s style="--i:${i * 18}deg"></s>`) : ''
  return `<div class="flower ${type} ${color}" style="${place(x, y, size, a)}">${repeat(n, (i) => `<b style="--i:${(i * 360) / n}deg"></b>`)}<u>${rays}</u></div>`
}
function leaf(x, y, w, h, a, color = 'pine', flip = 1) {
  return `<i class="leaf ${color}" style="left:${x}em;top:${y}em;width:${w}em;height:${h}em;transform:translate(-50%,-100%) rotate(${a}deg) scaleX(${flip})"></i>`
}
// A curved stem connects the two specified points.
function stem(x, y, end, bottom, bend = 1, w = 5) {
  const length = Math.hypot(end - x, bottom - y),
    angle = Math.atan2(x - end, bottom - y)
  return `<i class="stem" style="left:${x}em;top:${y}em;height:${length}em;width:${length * 0.24}em;border-width:${w}em;transform:rotate(${angle}rad) scaleX(${bend})"></i>`
}
export function garden() {
  return (
    '<div class="art landscape">' +
    [
      [199, 145, 302, 500, 1],
      [447, 105, 361, 510, -1],
      [578, 235, 470, 520, 1],
      [346, 265, 318, 510, 1],
      [86, 305, 216, 522, -1],
      [630, 112, 520, 500, -1, 3],
      [497, 348, 439, 520, -1],
      [278, 355, 295, 510, -1],
      [404, 415, 393, 510],
    ]
      .map((v) => stem(...v))
      .join('') +
    [
      [288, 473, 82, 232, -50, 'pine'],
      [260, 401, 54, 154, -77, 'green'],
      [245, 325, 43, 121, 18, 'green', -1],
      [375, 378, 80, 193, 42, 'pine', -1],
      [395, 260, 40, 130, -26, 'green'],
      [488, 458, 79, 192, 46, 'green', -1],
      [504, 382, 48, 142, 71, 'pine'],
      [582, 252, 41, 121, 53, 'green'],
      [600, 211, 32, 91, -23, 'green', -1],
      [180, 470, 51, 159, -63, 'pine'],
      [342, 495, 55, 151, 19, 'green'],
      [458, 508, 46, 154, 68, 'pine'],
      [271, 510, 45, 135, -34, 'light'],
      [416, 500, 53, 139, 24, 'pine', -1],
    ]
      .map((v) => leaf(...v))
      .join('') +
    flower('cosmos', 'violet', 447, 116, 194, 14) +
    flower('tulip', 'orange', 630, 106, 83, 28) +
    flower('daisy', 'ivory', 86, 301, 139, -14) +
    flower('poppy', 'red', 199, 151, 224, -16) +
    flower('tulip', 'pink', 574, 230, 151, 21) +
    flower('daisy', 'pink', 340, 268, 193, 12) +
    flower('cosmos', 'gold', 248, 382, 119, -17) +
    flower('poppy', 'ivory', 488, 365, 150, 14) +
    flower('cosmos', 'violet', 358, 453, 131, -6) +
    [
      [47, 197, 25],
      [319, 55, 19],
      [483, 225, 17],
      [684, 290, 30],
      [95, 401, 16],
    ]
      .map(([x, y, s]) => `<i class="spark" style="${place(x, y, s)}"></i>`)
      .join('') +
    '<i class="float-petal"></i><i class="float-petal two"></i></div>'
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
const blooms = [
  ['rose red', 'rose blush', 'rose red'],
  ['daisy ivory', 'daisy ivory', 'daisy ivory'],
  ['tulip pink', 'tulip blush', 'tulip pink'],
  ['cosmos violet', 'daisy gold', 'poppy ivory'],
  ['rose blush', 'rose ivory', 'rose blush'],
  ['poppy orange', 'daisy gold', 'poppy red'],
  ['cosmos violet', 'cosmos blush', 'daisy ivory'],
  ['daisy pink', 'rose blush', 'cosmos orange'],
]
export function productArt(style, category) {
  const vase = category === 'Vasos' || category === 'Arranjos'
  const tulip = style === 2
  const points = tulip
    ? [
        [94, 89, -28],
        [143, 63, -7],
        [211, 75, 23],
        [183, 106, 8],
        [124, 122, -12],
        [228, 126, 34],
        [74, 136, -37],
      ]
    : [
        [92, 101, -26],
        [150, 68, 7],
        [218, 93, 28],
        [67, 150, -36],
        [236, 148, 33],
        [123, 139, -9],
        [183, 130, 16],
      ]
  return (
    `<div class="art bunch palette${style}" aria-hidden="true"><i class="shade"></i>` +
    (vase ? '' : '<i class="paper"></i>') +
    points.map(([x, y]) => stem(x, y, 150, 267, 1, 3)).join('') +
    [
      [120, 179, 26, 140, -40],
      [189, 209, 32, 150, 41, 'green'],
      [174, 179, 28, 158, 9],
      [116, 168, 31, 118, -6, 'green'],
      [180, 175, 23, 132, 36],
      [110, 191, 26, 100, -60, 'green'],
      [190, 183, 26, 92, 63],
      [135, 196, 32, 137, -26],
    ]
      .map((v) => leaf(...v))
      .join('') +
    points
      .map(([x, y, a], i) =>
        flower(...blooms[style][i % 3].split(' '), x, y, (tulip ? 60 : 78) + (i % 3) * 4, a),
      )
      .join('') +
    leaf(154, 224, 25, 100, 40, 'green') +
    leaf(141, 209, 24, 97, -41) +
    (vase
      ? `<i class="vase ${category === 'Vasos' ? 'tall' : ''}"></i>`
      : '<i class="wrap-paper"></i><i class="bow"></i>') +
    '</div>'
  )
}
