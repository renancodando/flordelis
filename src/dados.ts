import caixa from './fotos/recortes/caixa.webp'
import brigadeiros from './fotos/recortes/brigadeiros.webp'
import laranja from './fotos/recortes/laranja.webp'
import pessego from './fotos/recortes/pessego.webp'
import rosas from './fotos/recortes/rosas-rosa.webp'
import tulipas from './fotos/recortes/tulipas.webp'
import ursoBranco from './fotos/recortes/urso-branco.webp'
import ursoCamiseta from './fotos/recortes/urso-camiseta.webp'
import ursoCaramelo from './fotos/recortes/urso-caramelo.webp'

export const loja = {
  whatsapp: '557798539242',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Floricultura+Flor+de+Lis+Rua+Alberto+Coimbra+Sandra+Regina+Barreiras+BA',
}

export interface Item { id: string; nome: string; preco: number; foto?: string }
export type Parte = 'flores' | 'pelucia' | 'chocolate'
// preço e estoque são de exemplo até a loja mandar os dela
export const partes: Record<Parte, Item[]> = {
  flores: [
    { id: 'tulipas', nome: 'Tulipas no vaso', preco: 179.9, foto: tulipas },
    { id: 'rosas', nome: 'Buquê de rosas', preco: 159.9, foto: rosas },
    { id: 'laranja', nome: 'Arranjo laranja', preco: 139.9, foto: laranja },
    { id: 'pessego', nome: 'Rosas pêssego no vaso', preco: 189.9, foto: pessego },
  ],
  pelucia: [
    { id: 'urso-camiseta', nome: 'Urso I love you', preco: 89.9, foto: ursoCamiseta },
    { id: 'urso-branco', nome: 'Urso branco', preco: 79.9, foto: ursoBranco },
    { id: 'urso-caramelo', nome: 'Urso caramelo', preco: 69.9, foto: ursoCaramelo },
    { id: 'sem-pelucia', nome: 'Sem pelúcia', preco: 0 },
  ],
  chocolate: [
    { id: 'brigadeiros', nome: '6 brigadeiros', preco: 29.9, foto: brigadeiros },
    { id: 'caixa', nome: 'Caixa de bombons', preco: 59.9, foto: caixa },
    { id: 'sem-chocolate', nome: 'Sem chocolate', preco: 0 },
  ],
}

// RNCWEB
