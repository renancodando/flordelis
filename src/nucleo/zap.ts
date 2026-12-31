export const linkDoZap = (numero: string, texto: string) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`
export const juntar = (...blocos: (string | false | undefined)[]) => blocos.filter(Boolean).join('\n\n')

// RNCWEB
