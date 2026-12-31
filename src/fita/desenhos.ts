import letras from './letras.json'

export const PONTOS = 1300
// cada ponto é [x, y, profundidade, largura]. Profundidade negativa passa por trás do buquê
type Ponto = [x: number, y: number, z?: number, l?: number]
interface Traco { pontos: Ponto[]; cortes?: [inicio: boolean, fim: boolean] }
export interface Desenho { tracos: Traco[]; meiaLargura: number; meiaAltura: number; estica?: boolean }

const espelhar = (pontos: Ponto[]) => pontos.map(([x, y, z, l]): Ponto => [-x, y, z, l])
const centrar = (x: number, y: number, ...pontos: Ponto[]) => pontos.map(([a, b, z, l]): Ponto => [a + x, b + y, z, l])

const petalaDeLis: Ponto[] = [[-0.02, 0.36, -0.5, 0.7], [-0.2, 0.16, -0.5], [-0.5, -0.12, -0.4], [-0.84, -0.16, 0.1], [-1.04, 0.06, 0.3], [-0.98, 0.34, 0.3], [-0.76, 0.42, 0.3], [-0.62, 0.27, 0.3], [-0.68, 0.11, 0.3], [-0.8, 0.14, 0.3, 0.8]]
const caudaDeLis: Ponto[] = [[-0.03, 0.4, 0.4, 0.7], [-0.13, 0.62, 0.4], [-0.33, 0.85, 0.4], [-0.6, 0.86, 0.4], [-0.7, 0.68, 0.4], [-0.56, 0.58, 0.4, 0.8]]
export const florDeLis: Desenho = {
  meiaLargura: 1.12,
  meiaAltura: 1.18,
  tracos: [
    { pontos: [[-0.06, 0.38, -0.8], [-0.34, 0.08, -0.8], [-0.56, -0.34, -0.8], [-0.36, -0.78, -0.8], [0, -1.12, -0.8], [0.36, -0.78, -0.78], [0.56, -0.34, -0.78], [0.34, 0.08, -0.78], [0.06, 0.38, -0.78]] },
    { pontos: petalaDeLis },
    { pontos: espelhar(petalaDeLis) },
    { pontos: caudaDeLis },
    { pontos: espelhar(caudaDeLis) },
    { pontos: [[0.03, 0.38, -0.9], [-0.17, 0.35, -0.6], [-0.2, 0.39, 0.7, 1.2], [0, 0.43, 0.9, 1.25], [0.2, 0.39, 0.9, 1.2], [0.17, 0.35, -0.6], [-0.03, 0.37, -0.9]] },
  ],
}

const alca: Ponto[] = [[0, 0, 0.3, 0.6], [-0.3, -0.34, 0.3], [-0.72, -0.52, 0.32], [-1, -0.28, 0.34], [-0.92, 0.08, 0.36], [-0.5, 0.17, 0.38], [0, 0.04, 0.4, 0.6]]
export const laco: Desenho = {
  meiaLargura: 1.1,
  meiaAltura: 1.1,
  tracos: [
    { pontos: [[0, 0.02, 0.1, 0.7], [-0.12, 0.34, 0.1], [-0.36, 0.56, 0.1], [-0.36, 0.8, 0.1], [-0.58, 1.06, 0.1]], cortes: [false, true] },
    { pontos: [[0, 0.02, 0.12, 0.7], [0.16, 0.3, 0.12], [0.3, 0.6, 0.12], [0.54, 0.76, 0.12], [0.56, 1.08, 0.12]], cortes: [false, true] },
    { pontos: alca },
    { pontos: espelhar(alca) },
    { pontos: [[-0.02, -0.15, 0.7, 1.05], [0.012, -0.05, 0.8, 1.15], [0.012, 0.06, 0.8, 1.15], [-0.02, 0.17, 0.7, 1.05]] },
  ],
}

// o caminho da vitrine mora no CSS, em --onda: pontos medidos a partir de cada foto. Mudou o layout, a fita acompanha
export function contornar(alvo: HTMLElement): Desenho {
  const area = alvo.getBoundingClientRect()
  const pontos = [...alvo.querySelectorAll('figure')].flatMap((foto) => {
    const c = foto.getBoundingClientRect()
    return getComputedStyle(foto).getPropertyValue('--onda').split(',').map((par): Ponto => {
      const [x = 0, y = 0] = par.trim().split(/\s+/).map(Number)
      return [((c.left + x * c.width - area.left) / area.width) * 2 - 1, ((c.top + y * c.height - area.top) / area.height) * 2 - 1, 0.2]
    })
  })
  return { meiaLargura: 1, meiaAltura: 1, estica: true, tracos: [{ pontos }] }
}

export const alfinete: Desenho = {
  meiaLargura: 0.95,
  meiaAltura: 1.12,
  tracos: [
    { pontos: [[-0.5, 1.04, 0.1], [-0.16, 0.94, 0.1], [0.03, 0.98, 0.1], [-0.2, 0.6, 0.2], [-0.62, 0.05, 0.2], [-0.72, -0.42, 0.2], [-0.42, -0.88, 0.2], [0, -1.02, 0.2], [0.42, -0.88, 0.2], [0.72, -0.42, 0.2], [0.62, 0.05, 0.2], [0.2, 0.6, 0.3], [-0.03, 0.98, 0.3], [0.16, 1.08, 0.3], [0.56, 0.98, 0.3]], cortes: [true, true] },
    { pontos: [[-0.26, -0.36, 0.3], [-0.08, -0.62, 0.3], [0.2, -0.54, 0.3], [0.28, -0.3, 0.3], [0.08, -0.1, 0.3], [-0.18, -0.16, 0.3], [-0.27, -0.4, 0.32]] },
  ],
}

// as letras de um traço só não têm acento. Mãe sem til não dá
const acentos: Record<string, Ponto[][]> = {
  '\u0301': [[[0, 0], [1.4, -1.8], [3, -4]]],
  '\u0300': [[[3, 0], [1.4, -1.8], [-0.4, -4]]],
  '\u0302': [[[-2, 0], [-0.4, -2.2], [1.2, -3.8], [2.4, -2], [3.4, 0]]],
  '\u0303': [[[-3, -0.6], [-1.6, -2.6], [0.4, -2], [2, -1.2], [3.8, -3.2]]],
  '\u0308': [[[-1.6, -1], [-1, -2.2]], [[2.4, -1], [3, -2.2]]],
  '\u0327': [[[0.2, 14], [0.9, 15.2], [1.6, 16.6], [0.2, 18], [-1.8, 17.6]]],
}
type Letra = { e: number; l: number; t: number[][] }
const alfabeto = letras as Record<string, Letra>

export function escrever(nome: string): Desenho {
  const tracos: Ponto[][] = []
  let cursor = 0
  let aberto: Ponto[] | undefined
  for (const sinal of nome.normalize('NFC')) {
    const [base = '', ...marcas] = sinal.normalize('NFD')
    const letra = alfabeto[base]
    if (!letra) {
      cursor += 9
      aberto = undefined
      continue
    }
    const meio = cursor - letra.e
    const acentuada = marcas.some((m) => m !== '\u0327' && acentos[m])
    const semPingo = acentuada && base === 'i' ? letra.t.slice(1) : letra.t
    let fim: Ponto[] | undefined
    for (const t of semPingo) {
      const pontos: Ponto[] = []
      for (let i = 0; i < t.length; i += 2) pontos.push([t[i]! + meio, t[i + 1]!])
      const ultimo = aberto?.at(-1)
      const primeiro = pontos[0]!
      if (aberto && ultimo && Math.hypot(ultimo[0] - primeiro[0], ultimo[1] - primeiro[1]) < 3) {
        aberto.push(...pontos.slice(1))
        fim = aberto
      } else {
        tracos.push(pontos)
        if (!fim || pontos.at(-1)![0] > fim.at(-1)![0]) fim = pontos
      }
    }
    for (const m of marcas) for (const p of acentos[m] ?? []) tracos.push(centrar(meio, base < 'a' ? -14 : -4.4, ...p))
    aberto = base < 'a' ? undefined : fim
    cursor += letra.l
  }
  const medidas = ([0, 1] as const).map((e) => {
    const todos = tracos.flat().map((p) => p[e])
    const [menor, maior] = [Math.min(...todos), Math.max(...todos)]
    return { centro: (menor + maior) / 2, metade: (maior - menor) / 2 + 2.5 }
  })
  const [h, v] = [medidas[0]!, medidas[1]!]
  const total = tracos.length
  return {
    meiaLargura: Math.max(20, h.metade),
    meiaAltura: Math.max(12, v.metade),
    tracos: tracos.map((t, k) => ({ pontos: t.map(([x, y], i): Ponto => [x - h.centro, y - v.centro, (0.8 * (k + i / t.length)) / total, 1]) })),
  }
}

export interface Assentado { pontos: Float32Array; solta: Float32Array; pontas: Float32Array; escala: number }

// a mesma fita sem os nós: vários traços viram um só, para ela correr inteira de um desenho ao outro
function soltar(pontos: Float32Array) {
  const passe = (de: Float32Array, raio: number) => {
    const para = new Float32Array(de.length)
    for (let e = 0; e < 4; e++) {
      const pegar = (i: number) => de[Math.min(PONTOS - 1, Math.max(0, i)) * 4 + e]!
      let soma = 0
      for (let i = -raio; i <= raio; i++) soma += pegar(i)
      for (let i = 0; i < PONTOS; i++) {
        para[i * 4 + e] = soma / (raio * 2 + 1)
        soma += pegar(i + raio + 1) - pegar(i - raio)
      }
    }
    return para
  }
  const solta = passe(passe(passe(pontos, 80), 60), 40)
  for (let i = 0; i < PONTOS; i++) solta[i * 4 + 3] = 1
  return solta
}

// distribui os pontos da fita por igual no desenho, já em pixels. Espaço torto entre eles aparece como fita amassada
export function assentar(desenho: Desenho, largura: number, altura: number): Assentado {
  const { meiaLargura, meiaAltura, estica } = desenho
  const escala = Math.min(largura / 2 / meiaLargura, altura / 2 / meiaAltura)
  const [ex, ey] = estica ? [largura / 2 / meiaLargura, altura / 2 / meiaAltura] : [escala, escala]
  const linhas = desenho.tracos.map(({ pontos, cortes }) => {
    const finos: number[][] = []
    for (let i = 0; i < pontos.length - 1; i++) {
      const [a, b, c, d] = [pontos[i - 1] ?? pontos[i]!, pontos[i]!, pontos[i + 1]!, pontos[i + 2] ?? pontos[i + 1]!]
      const passos = 14
      for (let k = i ? 1 : 0; k <= passos; k++) {
        const t = k / passos
        const curva = (e: 0 | 1) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3)
        const reta = (e: 2 | 3, padrao: number) => (b[e] ?? padrao) * (1 - t) + (c[e] ?? padrao) * t
        finos.push([curva(0) * ex + largura / 2, curva(1) * ey + altura / 2, reta(2, 0), reta(3, 1)])
      }
    }
    const andado = [0]
    for (let i = 1; i < finos.length; i++) andado.push(andado[i - 1]! + Math.hypot(finos[i]![0]! - finos[i - 1]![0]!, finos[i]![1]! - finos[i - 1]![1]!))
    return { finos, andado, comprimento: andado.at(-1)!, cortes: cortes ?? [false, false] }
  })
  const total = linhas.reduce((s, l) => s + l.comprimento, 0)
  const livres = PONTOS - linhas.length * 8
  const saida = new Float32Array(PONTOS * 4)
  const pontas = new Float32Array(PONTOS).fill(1e4)
  let n = 0
  linhas.forEach((linha, k) => {
    const quantos = k === linhas.length - 1 ? PONTOS - n : 8 + Math.floor((livres * linha.comprimento) / total)
    let j = 0
    for (let i = 0; i < quantos; i++) {
      // o primeiro e o último ficam sem largura: é a emenda escondida até o próximo traço
      const alvo = (Math.min(Math.max(i - 1, 0), quantos - 3) / (quantos - 3)) * linha.comprimento
      while (j < linha.andado.length - 2 && linha.andado[j + 1]! < alvo) j++
      const t = (alvo - linha.andado[j]!) / Math.max(1e-6, linha.andado[j + 1]! - linha.andado[j]!)
      const [p, q] = [linha.finos[j]!, linha.finos[j + 1]!]
      for (let e = 0; e < 4; e++) saida[n * 4 + e] = p[e]! + (q[e]! - p[e]!) * t
      if (i === 0 || i === quantos - 1) saida[n * 4 + 3] = 0
      if (linha.cortes[0]) pontas[n] = Math.min(pontas[n]!, alvo)
      if (linha.cortes[1]) pontas[n] = Math.min(pontas[n]!, linha.comprimento - alvo)
      n++
    }
  })
  return { pontos: saida, solta: linhas.length > 1 ? soltar(saida) : saida, pontas, escala }
}

// RNCWEB
