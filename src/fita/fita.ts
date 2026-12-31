import { busca, buscaTodos, menosMovimento } from '../nucleo/util.ts'
import { alfinete, assentar, contornar, escrever, florDeLis, laco, PONTOS, type Assentado, type Desenho } from './desenhos.ts'
import { pixel, vertice } from './sombreadores.ts'

interface Jeito { cor: string; largura: number; pena: number; firme: number; sopro: number }
// pena manda no fino e grosso, firme garante que a fita nunca suma de perfil
const jeitos: Record<string, Jeito & { desenho: (alvo: HTMLElement) => Desenho }> = {
  lis: { cor: '#f5b52e', largura: 0.16, pena: 0.5, firme: 0.68, sopro: 3.4, desenho: () => florDeLis },
  onda: { cor: '#d3122f', largura: 0.09, pena: 0.75, firme: 0.45, sopro: 6, desenho: contornar },
  laco: { cor: '#d3122f', largura: 0.29, pena: 0.38, firme: 0.72, sopro: 1.6, desenho: () => laco },
  nome: { cor: '#fff1e6', largura: 3.3, pena: 0.5, firme: 0.62, sopro: 0.9, desenho: (alvo) => escrever(alvo.textContent!.trim()) },
  alfinete: { cor: '#f5b52e', largura: 0.17, pena: 0.5, firme: 0.6, sopro: 3, desenho: () => alfinete },
}
interface Pose { nome: string; jeito: Jeito; desenho: Desenho; alvo: HTMLElement; secao: HTMLElement; x: number; y: number; l: number; a: number; comeca: number; acaba: number; atual?: Assentado; anterior?: Float32Array; meioCaminho: Float32Array; troca: number }

const POR_PONTO = 11
const prender = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n))
const macio = (t: number) => t * t * (3 - 2 * t)
const rgb = (cor: string) => [1, 3, 5].map((i) => parseInt(cor.slice(i, i + 2), 16) / 255) as [number, number, number]

export function iniciarFita() {
  const raiz = document.documentElement
  const quadro = busca<HTMLCanvasElement>('[data-fita-tela]')!
  const foto = busca<HTMLImageElement>('[data-buque]')!
  const parado = menosMovimento()
  const gl = quadro.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' })
  const nada = { reescrever: (_: string) => {}, balancar: () => {} }
  if (!gl) return raiz.classList.add('sem-fita'), nada

  const programa = gl.createProgram()
  for (const [tipo, fonte] of [[gl.VERTEX_SHADER, vertice], [gl.FRAGMENT_SHADER, pixel]] as const) {
    const s = gl.createShader(tipo)!
    gl.shaderSource(s, fonte)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
    gl.attachShader(programa, s)
  }
  gl.linkProgram(programa)
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) return raiz.classList.add('sem-fita'), nada
  gl.useProgram(programa)
  const malha = new Float32Array(PONTOS * 2 * POR_PONTO)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, malha.byteLength, gl.DYNAMIC_DRAW)
  let vao = 0
  for (const [nome, tamanho] of [['centro', 2], ['meia', 2], ['rumo', 2], ['resto', 4], ['corrida', 1]] as const) {
    const lugar = gl.getAttribLocation(programa, nome)
    gl.enableVertexAttribArray(lugar)
    gl.vertexAttribPointer(lugar, tamanho, gl.FLOAT, false, POR_PONTO * 4, vao * 4)
    vao += tamanho
  }
  const u = Object.fromEntries(['tela', 'sombra', 'cor', 'buque', 'densidade', 'temBuque'].map((n) => [n, gl.getUniformLocation(programa, n)]))
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.depthFunc(gl.LEQUAL)

  const poses: Pose[] = buscaTodos('[data-fita]').map((alvo) => {
    const nome = alvo.dataset.fita!
    const { desenho, ...jeito } = jeitos[nome]!
    return { nome, jeito, desenho: desenho(alvo), alvo, secao: alvo.closest('section')!, x: 0, y: 0, l: 0, a: 0, comeca: 0, acaba: 0, meioCaminho: new Float32Array(PONTOS * 4), troca: -1e4 }
  })
  const buque = { x: 0, y: 0, l: 1, a: 1, pronto: false }
  // desvio é o quanto cada ponto está fora do lugar. A mola puxa de volta e os vizinhos dividem o tranco
  const desvio = new Float32Array(PONTOS * 2)
  const pressa = new Float32Array(PONTOS * 2)
  const lugar = new Float32Array(PONTOS * 5)
  let largura = 1
  let altura = 1
  let densidade = 1
  let rolado = scrollY
  let antes = 0
  let agendado = 0
  let nasceu = 0

  const ondeEsta = (e: Element) => {
    const c = e.getBoundingClientRect()
    return { x: c.left + scrollX, y: c.top + scrollY, l: c.width, a: c.height }
  }
  function medir() {
    largura = quadro.clientWidth
    altura = quadro.clientHeight
    densidade = Math.min(devicePixelRatio || 1, 2)
    if (quadro.width !== Math.round(largura * densidade) || quadro.height !== Math.round(altura * densidade)) {
      quadro.width = Math.round(largura * densidade)
      quadro.height = Math.round(altura * densidade)
      gl!.viewport(0, 0, quadro.width, quadro.height)
    }
    for (const p of poses) {
      const { l, a } = p
      Object.assign(p, ondeEsta(p.alvo))
      const s = ondeEsta(p.secao)
      const meio = p.y + p.a / 2
      p.comeca = Math.min(meio, s.y + innerHeight / 2)
      p.acaba = Math.max(meio, s.y + s.a - innerHeight / 2)
      if (p.atual && l === p.l && a === p.a) continue
      if (p.nome === 'onda') p.desenho = contornar(p.alvo)
      p.atual = assentar(p.desenho, p.l, p.a)
    }
    Object.assign(buque, ondeEsta(foto))
    pedir()
  }

  function pontosDe(p: Pose, agora: number) {
    const novos = p.atual!.pontos
    const velhos = p.anterior
    if (!velhos) return novos
    if (agora - p.troca > 1000) {
      p.anterior = undefined
      return novos
    }
    for (let i = 0; i < PONTOS; i++) {
      const t = macio(prender(((agora - p.troca) / 900) * 1.5 - (i / PONTOS) * 0.5))
      for (let k = i * 4; k < i * 4 + 4; k++) p.meioCaminho[k] = velhos[k]! + (novos[k]! - velhos[k]!) * t
    }
    return p.meioCaminho
  }

  function rodar(agora: number) {
    agendado = 0
    nasceu ||= agora
    const salto = prender((agora - antes) / 1000, 0.004, 0.034)
    antes = agora
    const olho = rolado + innerHeight / 2
    let k = 0
    while (k < poses.length - 2 && olho > poses[k + 1]!.comeca) k++
    const [a, b] = [poses[k]!, poses[k + 1]!]
    const bruto = prender((olho - a.acaba) / Math.max(1, b.comeca - a.acaba))
    const t = parado ? Number(bruto > 0.5) : prender((bruto - 0.08) / 0.84)
    const mistura = (x: number, y: number) => x + (y - x) * t
    const chegada = parado ? 1 : prender((agora - nasceu) / 1900)

    const [va, vb, sa, sb] = [pontosDe(a, agora), pontosDe(b, agora), a.atual!.solta, b.atual!.solta]
    for (let i = 0; i < PONTOS; i++) {
      const s = i / PONTOS
      const j = i * 4
      const ti = macio(prender(t * 1.45 - s * 0.45))
      const [largaA, largaB] = [macio(prender(ti * 3.4)), macio(prender((1 - ti) * 3.4))]
      const mesclar = (e: number, somaA = 0, somaB = 0) => (va[j + e]! * (1 - largaA) + sa[j + e]! * largaA + somaA) * (1 - ti) + (vb[j + e]! * (1 - largaB) + sb[j + e]! * largaB + somaB) * ti
      const solta = Math.sin(ti * Math.PI) * Math.min(largura, 620) * 0.16
      const sopro = parado ? 0 : mistura(a.jeito.sopro, b.jeito.sopro)
      const nascer = macio(prender(chegada * 1.7 - s * 0.7))
      const longe = 1 - nascer
      const o = i * 5
      lugar[o] = mesclar(0, a.x, b.x) + Math.sin(s * 15 + agora / 900) * solta + Math.sin(s * 21 + agora / 1100) * sopro + longe * Math.sin(s * 24) * largura * 0.4
      lugar[o + 1] = mesclar(1, a.y, b.y) - rolado + Math.cos(s * 19 + agora / 1000) * solta * 0.5 + Math.cos(s * 17 + agora / 1300) * sopro * 0.8 - longe * altura * (0.55 + 0.4 * Math.cos(s * 17))
      lugar[o + 2] = mesclar(2)
      lugar[o + 3] = mesclar(3)
      lugar[o + 4] = Math.min(a.atual!.pontas[i]! + ti * 1e4, b.atual!.pontas[i]! + (1 - ti) * 1e4)
    }

    if (!parado) {
      const vezes = Math.ceil(salto / 0.0085)
      const h = salto / vezes
      const amortece = Math.exp(-4.2 * h)
      for (let vez = 0; vez < vezes; vez++) {
        for (let i = 0; i < PONTOS * 2; i++) {
          const [e, d] = [desvio[i - 2] ?? desvio[i]!, desvio[i + 2] ?? desvio[i]!]
          const [pe, pd] = [pressa[i - 2] ?? pressa[i]!, pressa[i + 2] ?? pressa[i]!]
          pressa[i] = (pressa[i]! + (-54 * desvio[i]! + 2600 * (e + d - 2 * desvio[i]!) + 24 * (pe + pd - 2 * pressa[i]!)) * h) * amortece
        }
        for (let i = 0; i < PONTOS * 2; i++) desvio[i] = prender(desvio[i]! + pressa[i]! * h, -260, 260)
      }
    }

    const meiaFita = (mistura(a.jeito.largura * a.atual!.escala, b.jeito.largura * b.atual!.escala) / 2) * (1 + Math.sin(t * Math.PI) * 0.25)
    const meia = a.nome === 'onda' || b.nome === 'onda' ? Math.min(meiaFita, 26) : meiaFita
    const [pena, firme] = [mistura(a.jeito.pena, b.jeito.pena), mistura(a.jeito.firme, b.jeito.firme)]
    let [rx, ry] = [1, 0]
    for (let i = 0; i < PONTOS; i++) {
      const o = i * 5
      const x = lugar[o]! + desvio[i * 2]!
      const y = lugar[o + 1]! + desvio[i * 2 + 1]!
      const p = Math.max(0, i - 1)
      const q = Math.min(PONTOS - 1, i + 1)
      const dx = lugar[q * 5]! + desvio[q * 2]! - lugar[p * 5]! - desvio[p * 2]!
      const dy = lugar[q * 5 + 1]! + desvio[q * 2 + 1]! - lugar[p * 5 + 1]! - desvio[p * 2 + 1]!
      const passo = Math.hypot(dx, dy)
      if (passo > 0.05) [rx, ry] = [dx / passo, dy / passo]
      // pena de caligrafia a 52 graus: a mesma fita fica larga numa direção e fina na outra
      const vx = 0.62 * pena - ry * firme
      const vy = 0.79 * pena + rx * firme
      const giro = rx * vy - ry * vx
      const l = meia * lugar[o + 3]! * prender((110 - passo) / 60)
      for (let lado = 0; lado < 2; lado++) {
        const m = (i * 2 + lado) * POR_PONTO
        const v = lado ? 1 : -1
        malha[m] = x
        malha[m + 1] = y
        malha[m + 2] = vx * l * v
        malha[m + 3] = vy * l * v
        malha[m + 4] = rx
        malha[m + 5] = ry
        malha[m + 6] = lugar[o + 2]!
        malha[m + 7] = v
        malha[m + 8] = giro
        malha[m + 9] = lugar[o + 4]!
        malha[m + 10] = i / PONTOS
      }
    }
    gl!.bufferSubData(gl!.ARRAY_BUFFER, 0, malha)
    const [ca, cb] = [rgb(a.jeito.cor), rgb(b.jeito.cor)]
    gl!.uniform3f(u.cor!, mistura(ca[0], cb[0]), mistura(ca[1], cb[1]), mistura(ca[2], cb[2]))
    gl!.uniform2f(u.tela!, largura, altura)
    gl!.uniform1f(u.densidade!, densidade)
    gl!.uniform1f(u.temBuque!, Number(buque.pronto && k === 0))
    gl!.uniform4f(u.buque!, buque.x, buque.y - rolado, buque.l, buque.a)
    gl!.depthMask(true)
    gl!.clearColor(0, 0, 0, 0)
    gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT)
    gl!.disable(gl!.DEPTH_TEST)
    gl!.uniform1f(u.sombra!, 1)
    // sombra somada em cima de sombra virava um tufo preto em cada dobra
    gl!.blendEquation(gl!.MAX)
    gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, PONTOS * 2)
    gl!.blendEquation(gl!.FUNC_ADD)
    gl!.enable(gl!.DEPTH_TEST)
    gl!.uniform1f(u.sombra!, 0)
    gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, PONTOS * 2)
    if (!parado && !document.hidden) pedir()
  }
  const pedir = () => void (agendado ||= requestAnimationFrame(rodar))

  function empurrar(x: number, y: number, fx: number, fy: number, raio: number) {
    if (parado) return
    for (let i = 0; i < PONTOS; i++) {
      const d = Math.hypot(lugar[i * 5]! + desvio[i * 2]! - x, lugar[i * 5 + 1]! + desvio[i * 2 + 1]! - y)
      if (d > raio) continue
      const f = macio(1 - d / raio)
      pressa[i * 2]! += fx * f
      pressa[i * 2 + 1]! += fy * f
    }
  }
  let ultimo: { x: number; y: number } | null = null
  const passar = (x: number, y: number) => {
    if (ultimo) empurrar(x, y, prender((x - ultimo.x) * 26, -900, 900), prender((y - ultimo.y) * 26, -900, 900), 120)
    ultimo = { x, y }
  }
  addEventListener('pointermove', (e) => e.pointerType === 'mouse' && passar(e.clientX, e.clientY), { passive: true })
  addEventListener('touchmove', (e) => passar(e.touches[0]!.clientX, e.touches[0]!.clientY), { passive: true })
  addEventListener('touchend', () => (ultimo = null), { passive: true })

  addEventListener('scroll', () => {
    const andou = scrollY - rolado
    rolado = scrollY
    if (!parado) for (let i = 0; i < PONTOS; i++) desvio[i * 2 + 1] = prender(desvio[i * 2 + 1]! + prender(andou, -90, 90) * (0.22 + 0.16 * Math.sin(i / 47)), -200, 200)
    pedir()
  }, { passive: true })
  document.addEventListener('visibilitychange', pedir)
  // o iPhone derruba o 3D quando falta memória. Melhor ficar sem fita do que com um buraco preto
  quadro.addEventListener('webglcontextlost', () => raiz.classList.replace('com-fita', 'sem-fita'))

  void foto.decode().then(() => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, foto)
    gl.generateMipmap(gl.TEXTURE_2D)
    for (const borda of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, borda, gl.CLAMP_TO_EDGE)
    buque.pronto = true
    pedir()
  }).catch(() => {})
  const vigia = new ResizeObserver(medir)
  vigia.observe(document.body)
  vigia.observe(quadro)
  medir()
  raiz.classList.add('com-fita')

  return {
    reescrever(texto: string) {
      const p = poses.find((x) => x.nome === 'nome')
      if (!p?.atual) return
      const agora = performance.now()
      const foiAte = pontosDe(p, agora).slice()
      p.desenho = escrever(texto)
      p.atual = assentar(p.desenho, p.l, p.a)
      p.anterior = parado ? undefined : foiAte
      p.troca = agora
      pedir()
    },
    balancar() {
      for (let i = 0; i < PONTOS; i++) pressa[i * 2 + 1]! -= 240 * Math.sin((i / PONTOS) * 9)
      pedir()
    },
  }
}

// RNCWEB: uma fita só, do topo ao rodapé
