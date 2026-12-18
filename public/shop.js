import { garden, productArt } from './art.js'
import { $, categories, api, dialog, show, esc, money, picture, notify } from './ui.js'

$('#garden').innerHTML = garden()
const load = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}
let cart = load('flora-cart', {}),
  favorites = new Set(load('flora-favorites', []))
let products = [],
  phone = '',
  category = 'Todos',
  query = '',
  limit = '',
  onlyFavorites = false
const find = (id) => products.find((p) => p.id === id)
const button = (action, text, css = 'outline', id = '') =>
  `<button type="button" class="${css}" data-action="${action}" data-id="${id}">${text}</button>`
const favorite = (p) =>
  `<button class="like" data-action="like" data-id="${p.id}" aria-label="Favoritar ${esc(p.name)}" aria-pressed="${favorites.has(p.id)}"><i class="icon heart"></i></button>`
const empty = (text) =>
  `<div class="empty"><h3>${text}</h3>${button('reset', 'Ver catálogo', 'primary')}</div>`
function sync() {
  $('#count').textContent = Object.values(cart).reduce((a, b) => a + b, 0)
  $('[data-action=favorites]').classList.toggle('has-fav', favorites.size > 0)
  try {
    localStorage.setItem('flora-cart', JSON.stringify(cart))
    localStorage.setItem('flora-favorites', JSON.stringify([...favorites]))
  } catch {
    notify('Armazenamento indisponível. Alterações apenas nesta página.')
  }
}
// Build the detailed CSS petals only when their card approaches the viewport.
const artwork = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || !target.isConnected) continue
      const p = find(Number(target.dataset.art))
      target.innerHTML = productArt(p.style, p.category)
      artwork.unobserve(target)
    }
  },
  { rootMargin: '120px' },
)
const hero = $('.hero')
new IntersectionObserver(([entry]) => {
  hero.classList.toggle('offscreen', !entry.isIntersecting)
}).observe(hero)
function card(p) {
  return `<article class="card">
    <button class="product" data-action="detail" data-id="${p.id}">
    <div class="picture t${p.style}" data-art="${p.id}"></div>${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}
    <h3>${esc(p.name)}</h3><span class="price">${money(p.price)}</span></button>
    ${favorite(p)}
    <button class="round plus" aria-label="Adicionar ${esc(p.name)}" data-action="add" data-id="${p.id}">+</button>
    </article>`
}
const normalized = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
function matching(s) {
  return products.filter((p) =>
    normalized(p.name + ' ' + p.description + ' ' + p.category).includes(normalized(s.trim())),
  )
}
function render() {
  $('#categories').innerHTML = ['Todos', ...categories]
    .map(
      (c) =>
        `<button class="chip" aria-pressed="${c === category}" data-action="category">${c}</button>`,
    )
    .join('')
  let items = matching(query).filter(
    (p) =>
      (category === 'Todos' || p.category === category) &&
      (!limit || p.price <= Math.round(limit * 100)) &&
      (!onlyFavorites || favorites.has(p.id)),
  )
  const order = $('#sort').selectedIndex
  if (order)
    items.sort(
      [
        null,
        (a, b) => a.price - b.price,
        (a, b) => b.price - a.price,
        (a, b) => a.name.localeCompare(b.name, 'pt-BR'),
      ][order],
    )
  const filters = [
    query && 'Busca por “' + esc(query) + '”',
    limit && 'Até ' + money(limit * 100),
    onlyFavorites && 'Favoritos',
  ].filter(Boolean)
  $('#active').innerHTML = filters.length
    ? `<div class="row">${filters.join(' · ')}${button('reset', 'Limpar ×', '')}</div>`
    : ''
  artwork.disconnect()
  $('#products').innerHTML = items.map(card).join('') || empty('Nenhuma flor encontrada')
  document.querySelectorAll('[data-art]').forEach((el) => artwork.observe(el))
}
$('#sort').onchange = render
function catalog() {
  dialog.close()
  render()
  $('#catalogo').scrollIntoView()
}
function listItem(p, extra = '') {
  return `<div class="line">${picture(p)}<div class="grow">${button('detail', esc(p.name), 'name', p.id)}<div>${money(p.price)}</div></div>${extra}</div>`
}
function search() {
  show(
    `<h2>Buscar flores</h2><form id="search"><label>Nome, categoria ou descrição<input autofocus type="search" maxlength="80" value="${esc(query)}" placeholder="Ex. rosas"></label><button class="primary">Ver resultados</button></form><div id="matches"></div>`,
  )
  const field = $('#search input')
  field.oninput = () =>
    ($('#matches').innerHTML =
      matching(field.value)
        .slice(0, 5)
        .map((p) => listItem(p))
        .join('') || '<p>Nenhum resultado.</p>')
  field.oninput()
  $('#search').onsubmit = (e) => {
    e.preventDefault()
    reset()
    query = field.value.trim()
    catalog()
  }
}
function detail(p) {
  show(
    `<div class="detail">${picture(p)}${favorite(p)}</div><small>${p.category}</small><h2>${esc(p.name)}</h2><h3>${money(p.price)}</h3><p>${esc(p.description)}</p><p class="note">Ilustração de referência. Flores e tons podem variar conforme a estação.</p>${button('add', 'Adicionar à sacola', 'primary', p.id)}`,
  )
}
function bag() {
  const items = products.filter((p) => cart[p.id])
  const total = items.reduce((sum, p) => sum + p.price * cart[p.id], 0)
  if (!items.length) return show('<h2>Sacola</h2>' + empty('Sua sacola está vazia'))
  const message = [
    'Olá, Flora! Gostaria de encomendar:',
    ...items.map((p) => `${cart[p.id]} × ${p.name} — ${money(p.price * cart[p.id])}`),
    'Subtotal: ' + money(total),
    'Podemos combinar disponibilidade, entrega e pagamento?',
  ].join('\n')
  show(`<h2>Minha sacola</h2>${items.map((p) => listItem(p, `<div class="qty"><button aria-label="Diminuir quantidade" data-action="less" data-id="${p.id}">−</button>${cart[p.id]}<button aria-label="Aumentar quantidade" data-action="more" data-id="${p.id}" ${cart[p.id] >= 99 ? 'disabled' : ''}>+</button></div>${button('remove', 'Remover', 'remove', p.id)}`)).join('')}
    <div class="row subtotal">Subtotal <strong>${money(total)}</strong></div>
    <p class="note">Confirme a disponibilidade, o frete e o pagamento diretamente com a floricultura.</p>
    ${
      phone
        ? `<a class="primary" href="https://wa.me/${phone}?text=${encodeURIComponent(message)}" target="_blank" rel="noopener noreferrer">Pedir pelo WhatsApp</a>`
        : `<label>WhatsApp ainda não configurado<textarea readonly rows="5">${esc(message)}</textarea></label>${button('copy', 'Copiar pedido', 'primary')}`
    }
    ${button('close', 'Continuar comprando', 'secondary')}`)
}
function filters() {
  show(`<h2>Filtros</h2><form id="filters"><label>Categoria<select>${['Todos', ...categories].map((c) => `<option ${category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
    <label>Preço máximo (R$)<input type="number" min="0.01" step="0.01" max="99999.99" placeholder="Sem limite" value="${limit}"></label>
    <label class="check"><input type="checkbox" ${onlyFavorites ? 'checked' : ''}> Apenas favoritos</label>
    <button class="primary">Aplicar filtros</button>${button('reset', 'Limpar filtros', 'secondary')}</form>`)
  $('#filters').onsubmit = (e) => {
    e.preventDefault()
    category = $('#filters select').value
    limit = $('#filters input').value
    onlyFavorites = $('#filters [type=checkbox]').checked
    catalog()
  }
}
function reset() {
  category = 'Todos'
  query = ''
  limit = ''
  onlyFavorites = false
}
const info = {
  menu:
    '<h2>Flora</h2>' +
    button('reset', 'Catálogo', 'primary') +
    button('about', 'Sobre nós', 'secondary') +
    button('help', 'Como comprar', 'secondary'),
  about:
    '<h2>Sobre a Flora</h2><p>Somos uma floricultura artesanal. Combinamos cores, texturas e flores da estação em buquês e arranjos montados à mão, um pedido por vez.</p><p>Quer enviar uma mensagem junto com as flores? Conte para a gente na hora de combinar o pedido.</p>' +
    button('reset', 'Explorar catálogo', 'primary'),
  help:
    '<h2>Como comprar</h2><h3>1. Escolha as flores</h3><p>Confira os detalhes de cada criação e adicione suas escolhas à sacola.</p><h3>2. Revise o pedido</h3><p>Ajuste as quantidades e confira o subtotal.</p><h3>3. Combine a entrega</h3><p>Envie o resumo para a floricultura pelo WhatsApp. Combine a data, o endereço, o frete e a forma de pagamento. O pedido só é confirmado após o atendimento.</p>' +
    button('cart', 'Ver sacola', 'primary'),
}
document.addEventListener('click', async (event) => {
  const el = event.target.closest('[data-action]')
  if (!el) return
  const action = el.dataset.action,
    id = Number(el.dataset.id)
  if (info[action]) return show(info[action])
  switch (action) {
    case 'motion': {
      const paused = hero.classList.toggle('paused')
      el.title = paused ? 'Retomar animações' : 'Pausar animações'
      el.setAttribute('aria-label', el.title)
      break
    }
    case 'category':
      category = el.textContent
      render()
      $('#categories [aria-pressed=true]').focus({ preventScroll: true })
      break
    case 'search':
      search()
      break
    case 'reset':
      reset()
      catalog()
      break
    case 'filter':
      filters()
      break
    case 'favorites':
      reset()
      onlyFavorites = true
      catalog()
      break
    case 'like':
      if (favorites.has(id)) favorites.delete(id)
      else favorites.add(id)
      sync()
      if (onlyFavorites) render()
      document
        .querySelectorAll(`[data-action="like"][data-id="${id}"]`)
        .forEach((b) => b.setAttribute('aria-pressed', favorites.has(id)))
      break
    case 'detail':
      detail(find(id))
      break
    case 'add':
    case 'more':
    case 'less':
    case 'remove':
      cart[id] = Math.min(99, (cart[id] || 0) + (action === 'less' ? -1 : 1))
      if (action === 'remove' || !cart[id]) delete cart[id]
      sync()
      bag()
      break
    case 'cart':
      bag()
      break
    case 'copy':
      try {
        await navigator.clipboard.writeText($('textarea').value)
        el.textContent = 'Pedido copiado!'
      } catch {
        $('textarea').select()
        el.textContent = 'Selecione Copiar no seu dispositivo'
      }
      break
  }
})
async function start() {
  try {
    const data = await api('catalog')
    products = data.products
    phone = data.phone
    cart = Object.fromEntries(
      Object.entries(cart).filter(([id, n]) => find(+id) && Number.isInteger(n) && n > 0 && n <= 99),
    )
    favorites = new Set([...favorites].filter(find))
    sync()
    render()
  } catch {
    $('#products').innerHTML =
      '<div class="empty">Não foi possível carregar o catálogo. <a href="/">Tentar novamente</a></div>'
  }
}
start()
