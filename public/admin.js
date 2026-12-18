import { $, categories, api, dialog, show, esc, money, picture, notify } from './ui.js'
import { styles } from './art.js'
let data
const main = $('#admin')
function login(message = '') {
  dialog.close()
  data = null
  main.innerHTML = `<form id="login" class="box"><div class="eyebrow">Área administrativa</div>
    <h2>Entrar no painel</h2><label>Senha<input type="password" name="password" autocomplete="current-password" required></label>
    <div class="error" role="alert">${esc(message)}</div><button class="primary">Entrar</button></form>`
}
function dashboard() {
  dialog.close()
  const { products, phone } = data
  main.innerHTML = `<div class="row"><h2>Minha loja</h2><button class="outline" id="logout">Sair</button></div>
    <form id="phone" class="box"><label>WhatsApp de pedidos<input type="tel" name="phone" placeholder="55 + DDD + número" maxlength="22" value="${esc(phone)}"></label>
    <button class="outline">Salvar contato</button>
    <div class="note">${phone ? 'Pedidos direcionados a +' + esc(phone) : 'Sem contato cadastrado, o cliente pode copiar o pedido.'}</div><div class="error" role="alert"></div></form>
    <div class="row"><h3>Produtos (${products.length})</h3><button class="primary" id="new">+ Novo produto</button></div>
    <section class="box">${products.map((p) => `<div class="line">${picture(p)}<div class="grow"><strong>${esc(p.name)}</strong><div>${money(p.price)} · ${p.visible ? 'Publicado' : 'Oculto'}</div></div><button class="outline" data-edit="${p.id}">Editar</button></div>`).join('') || 'Cadastre seu primeiro produto.'}</section>`
}
const options = (list, value) =>
  list
    .map(
      (item) =>
        `<option value="${item}" ${item === value ? 'selected' : ''}>${item || 'Nenhum'}</option>`,
    )
    .join('')
function editor(p = { style: 0, category: categories[0], visible: true }) {
  show(`<h2>${p.id ? 'Editar' : 'Novo'} produto</h2>
    <form id="product" data-id="${p.id || ''}">
    <div id="preview">${picture(p)}</div>
    <label>Nome<input name="name" required maxlength="65" value="${esc(p.name || '')}"></label>
    <div class="pair">
    <label>Categoria<select name="category">${options(categories, p.category)}</select></label>
    <label>Preço (R$)<input type="number" name="price" required step=".01" min=".01" max="99999.99" value="${p.price ? (p.price / 100).toFixed(2) : ''}"></label></div>
    <div class="pair"><label>Composição<select name="style">${options(styles, styles[p.style])}</select></label>
    <label>Selo<select name="badge">${options(['', 'Mais vendido', 'Novidade', 'Especial'], p.badge)}</select></label></div>
    <label>Descrição<textarea required name="description" maxlength="600" rows="3">${esc(p.description || '')}</textarea></label>
    <label class="check"><input name="visible" type="checkbox" ${p.visible ? 'checked' : ''}> Publicar na loja</label>
    <div class="error" role="alert"></div>
    <button class="primary">Salvar produto</button>
    ${p.id ? '<button type="button" class="secondary danger" id="delete">Excluir produto</button>' : ''}</form>`)
  $('#product').onchange = () =>
    ($('#preview').innerHTML = picture({
      style: $('[name=style]').selectedIndex,
      category: $('[name=category]').value,
    }))
}
document.onclick = async (e) => {
  const target = e.target
  if (target.id === 'new') editor()
  if (target.dataset.edit) editor(data.products.find((p) => p.id === +target.dataset.edit))
  if (target.id === 'logout') {
    try {
      await api('logout', 'POST', {})
      login()
    } catch {
      login('Confirme a saída recarregando a página.')
    }
  }
  if (target.id === 'delete') {
    const id = $('#product').dataset.id
    show(`<h2>Excluir produto?</h2><p>“${esc(data.products.find((p) => p.id === +id).name)}” será removido permanentemente.</p>
      <form id="remove" data-id="${id}"><div class="error" role="alert"></div><button class="primary">Confirmar exclusão</button><button type="button" class="secondary" data-edit="${id}">Cancelar</button></form>`)
  }
}
document.onsubmit = async (e) => {
  e.preventDefault()
  const form = e.target,
    id = form.dataset.id
  const input = Object.fromEntries(new FormData(form))
  let path = form.id,
    method = 'POST'
  if (path === 'phone') {
    method = 'PUT'
    input.phone = input.phone.replace(/[ ()+-]/g, '')
  } else if (path === 'product' || path === 'remove') {
    method = path === 'remove' ? 'DELETE' : id ? 'PUT' : 'POST'
    path = id ? 'products/' + id : 'products'
    Object.assign(input, {
      style: styles.indexOf(input.style),
      visible: !!input.visible,
      price: Math.round(+input.price * 100),
    })
  }
  const submit = e.submitter
  submit.disabled = true
  try {
    data = await api(path, method, input)
    dashboard()
    if (path !== 'login') notify(method === 'DELETE' ? 'Produto excluído.' : 'Alterações salvas.')
  } catch (err) {
    if (err.status === 401) return login(err.message)
    form.querySelector('.error').textContent = err.status
      ? err.message
      : 'Não foi possível salvar. Tente novamente.'
  } finally {
    submit.disabled = false
  }
}
api('admin')
  .then((result) => {
    data = result
    dashboard()
  })
  .catch((err) => {
    if (err.status === 503)
      main.innerHTML =
        '<div class="box"><h2>Painel em configuração</h2><p>A administração ainda não está disponível. A loja continua aberta.</p><a href="/" class="primary">Ver catálogo</a></div>'
    else login()
  })
