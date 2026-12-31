import { loja, partes, type Item, type Parte } from './dados.ts'
import { iniciarFita } from './fita/fita.ts'
import { busca, buscaTodos, limpar, menosMovimento, reais } from './nucleo/util.ts'
import { juntar, linkDoZap } from './nucleo/zap.ts'

const fita = iniciarFita()

// ---- montar o presente

const pedido = busca<HTMLFormElement>('[data-pedido]')!
const nomes = Object.keys(partes) as Parte[]
for (const parte of nomes) {
  busca(`[data-opcoes="${parte}"]`)!.insertAdjacentHTML('beforeend', partes[parte].map((item, i) => `
    <label><input type="radio" name="${parte}" value="${item.id}" form="pedido" ${i ? '' : 'checked'} />
      <span class="opcao__foto">${item.foto ? `<img src="${item.foto}" loading="lazy" decoding="async" alt="" />` : ''}</span>
      <span>${limpar(item.nome)}</span><b>${item.preco ? reais(item.preco) : ''}</b></label>`).join(''))
}
const lerPresente = () => {
  const dados = new FormData(pedido)
  return nomes.map((parte) => partes[parte].find((i) => i.id === dados.get(parte))!).filter((i) => i.preco)
}
const somar = (itens: Item[]) => reais(itens.reduce((s, i) => s + i.preco, 0))
const lista = new Intl.ListFormat('pt-BR')

function mostrarPresente(mudou?: Parte) {
  const dados = new FormData(pedido)
  for (const parte of mudou ? [mudou] : nomes) {
    const { foto, nome, id } = partes[parte].find((i) => i.id === dados.get(parte))!
    const imagem = busca<HTMLImageElement>(`[data-parte="${parte}"]`)!
    imagem.dataset.item = id
    imagem.hidden = !foto
    if (!foto) continue
    imagem.src = foto
    imagem.alt = nome
    if (mudou && !menosMovimento()) imagem.animate([{ translate: '0 -38%', scale: '.86 1.1', opacity: 0 }, { translate: '0 0', scale: '1.1 .88', opacity: 1, offset: 0.55 }, { scale: '.96 1.05', offset: 0.78 }, { scale: '1' }], { duration: 620, easing: 'cubic-bezier(.3,.7,.3,1)' })
  }
  if (mudou) fita.balancar()
  const itens = lerPresente()
  for (const e of buscaTodos('[data-total]')) e.textContent = somar(itens)
  for (const e of buscaTodos('[data-resumo]')) e.textContent = lista.format(itens.map((i, k) => (k ? i.nome[0]!.toLowerCase() + i.nome.slice(1) : i.nome)))
}
document.addEventListener('change', (evento) => {
  const { name } = evento.target as HTMLInputElement
  if (name in partes) mostrarPresente(name as Parte)
})
mostrarPresente()

// ---- a fita escreve

const quem = busca<HTMLInputElement>('[name=quem]')!
const escrito = busca('[data-escrito]')!
let espera = 0
quem.addEventListener('input', () => {
  clearTimeout(espera)
  espera = window.setTimeout(() => {
    const nome = quem.value.trim() || 'Você'
    escrito.textContent = nome
    fita.escreverNome(nome)
  }, 220)
})

const quando = busca<HTMLInputElement>('[name=quando]')!
quando.min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10)
pedido.addEventListener('submit', (evento) => {
  evento.preventDefault()
  const d = Object.fromEntries(new FormData(pedido)) as Record<string, string>
  const itens = lerPresente()
  const dia = d.quando && d.quando.split('-').reverse().slice(0, 2).join('/')
  const texto = juntar(
    'Oi! Montei este presente pelo site:',
    `${itens.map((i) => `1 x ${i.nome}`).join('\n')}\nTotal de exemplo: ${somar(itens)}`,
    [d.quem && `*Para:* ${d.quem.trim()}`, d.recado && `*Cartão:* ${d.recado.trim()}`, dia && `*Quando:* ${dia}`, `*Como:* ${d.como}`].filter(Boolean).join('\n'),
    'Podem confirmar o que tem e o valor?',
  )
  window.open(linkDoZap(loja.whatsapp, texto), '_blank', 'noopener')
})

// ---- links

for (const link of buscaTodos<HTMLAnchorElement>('[data-igual]')) link.href = linkDoZap(loja.whatsapp, `Oi! Vi no site e queria um igual: ${link.dataset.igual}. Tem para hoje?`)
for (const link of buscaTodos<HTMLAnchorElement>('[data-zap]')) link.href = linkDoZap(loja.whatsapp, 'Oi! Vim pelo site e queria uma ajuda.')
busca<HTMLAnchorElement>('[data-mapa]')!.href = loja.mapa

// RNCWEB
