import { pedidoPara, whatsapp } from './dados.ts'
import { iniciarFita } from './fita/fita.ts'
import { busca, buscaTodos } from './nucleo/util.ts'
import { linkDoZap } from './nucleo/zap.ts'

const fita = iniciarFita()

const escrito = busca('[data-escrito]')!
const mandar = busca<HTMLAnchorElement>('[data-mandar]')!
busca('[data-frases]')!.addEventListener('change', (evento) => {
  const frase = (evento.target as HTMLInputElement).value
  escrito.textContent = frase
  mandar.href = linkDoZap(whatsapp, pedidoPara(frase))
  fita.reescrever(frase)
})
busca('[data-mesa]')!.addEventListener('pointerdown', fita.balancar)

// o botão que acompanha a tela só entra quando não tem outro igual à vista. Dois juntos é desespero
const flutuante = busca('[data-flutuante]')!
const visiveis = new Set<Element>()
const vigia = new IntersectionObserver((mudancas) => {
  for (const { target, isIntersecting } of mudancas) visiveis[isIntersecting ? 'add' : 'delete'](target)
  flutuante.inert = visiveis.size > 0
})
for (const botao of buscaTodos('main .botao')) vigia.observe(botao)

// RNCWEB
