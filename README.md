# Flor de Lis, Barreiras BA

Prévia de landing page feita pela RNCWEB para a Floricultura Flor de Lis.

Uma fita de cetim em 3D atravessa a página inteira: abre como flor-de-lis em volta do buquê, contorna as fotos da loja, escreve o que a pessoa quer dizer, vira o laço do presente e termina marcando o endereço.

A página tem uma ação só: chamar no WhatsApp.

## Rodar

```bash
npm install
npm run dev
```

`npm run build` confere os tipos e gera a pasta `dist`.

## Onde mexer

- `src/dados.ts`: número do WhatsApp e mensagem do pedido
- `index.html`: textos, fotos, frases e endereço. `{{zap:mensagem}}` vira link do WhatsApp na publicação
- `src/estilos.css`: `--onda` é o caminho da fita em volta de cada foto
- `src/fita/desenhos.ts`: desenhos que a fita faz
- `src/fotos/`: fotos da vitrine e recortes do presente

## Antes de virar o site oficial

- Fotos e textos são de exemplo. As fotos vieram do Unsplash.
- O site pede para não aparecer no Google. Para liberar, tire o `robots` do `index.html` e o `X-Robots-Tag` do `vercel.json`.
- As letras da fita vêm do alfabeto Hershey Script, de domínio público.

RNCWEB
