# Flor de Lis, Barreiras BA

Prévia de landing page feita pela RNCWEB para a Floricultura Flor de Lis.

Uma fita de cetim em 3D atravessa a página inteira: abre como flor-de-lis em volta do buquê, passa entre as fotos da vitrine, vira o laço do presente, escreve o nome de quem vai receber e termina marcando o endereço.

## Rodar

```bash
npm install
npm run dev
```

`npm run build` confere os tipos e gera a pasta `dist`.

## Onde mexer

- `src/dados.ts`: WhatsApp, mapa, flores, pelúcias, chocolates e preços
- `index.html`: textos, vitrine e endereço
- `src/fita/desenhos.ts`: desenhos que a fita faz
- `src/fotos/`: fotos da vitrine e recortes do presente

## Antes de virar o site oficial

- Fotos, preços e estoque são de exemplo. As fotos vieram do Unsplash.
- O site pede para não aparecer no Google. Para liberar, tire o `robots` do `index.html` e o `X-Robots-Tag` do `vercel.json`.
- As letras da fita vêm do alfabeto Hershey Script, de domínio público.

RNCWEB
