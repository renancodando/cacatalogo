import { productArt } from './art.js'
export const $ = (s) => document.querySelector(s)
export const categories = ['Buquês', 'Arranjos', 'Vasos', 'Presentes']
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
export const money = (cents) => currency.format(cents / 100)
export const esc = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export const picture = (p) => `<div class="picture t${p.style}">${productArt(p.style, p.category)}</div>`
export async function api(path, method = 'GET', input) {
  const response = await fetch('/api/' + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  const data = await response.json()
  if (!response.ok) throw Object.assign(Error(data.error), { status: response.status })
  return data
}
export const dialog = $('dialog')
export function show(content) {
  $('#panel').innerHTML = content
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  const first = $('#panel [autofocus]') || $('.close')
  first.focus({ preventScroll: true })
}
dialog.onclick = (e) => {
  if (
    e.target.closest('[data-action="close"]') ||
    (e.target === dialog && e.clientX < dialog.getBoundingClientRect().left)
  )
    dialog.close()
}
let timer
export function notify(message) {
  const el = $('#toast')
  el.textContent = message
  clearTimeout(timer)
  timer = setTimeout(() => (el.textContent = ''), 2500)
}
