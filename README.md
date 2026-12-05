# Ranking Graham – B3

## Publicar (≈10 min, grátis)
1. Crie conta em https://brapi.dev e copie seu **token**.
2. Crie conta em https://vercel.com e instale a CLI: `npm i -g vercel`
3. Nesta pasta: `vercel` (aceite os padrões) e depois adicione o token:
   `vercel env add BRAPI_TOKEN` (cole o token, marque Production) e rode `vercel --prod`.
   (Alternativa sem CLI: suba a pasta para um repositório no GitHub, importe em vercel.com e defina BRAPI_TOKEN em Settings → Environment Variables.)
4. Abra a URL gerada. O app carrega os dados sozinho.

## Se algum indicador vier vazio
Abra `https://SEU-APP.vercel.app/api/stocks?t=PETR4&debug=1` para ver o JSON bruto da brapi.
Os nomes dos campos ficam em `api/stocks.js` (função `map`); ajuste conforme o seu plano.
Indicadores como ROE e dívida/EBITDA dependem de módulos que podem exigir plano pago.
