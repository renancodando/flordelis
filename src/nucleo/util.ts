export const busca = <T extends Element = HTMLElement>(seletor: string, raiz: ParentNode = document) =>
  raiz.querySelector<T>(seletor)

export const buscaTodos = <T extends Element = HTMLElement>(seletor: string, raiz: ParentNode = document) =>
  [...raiz.querySelectorAll<T>(seletor)]

// RNCWEB
export const menosMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches
