# Digisystem Backend Público (Express)

API pública e simples para catálogo de produtos, manuais e recomendação de medidores.

## Rotas

- `GET /products` → Lista catálogo
- `GET /manuals/:slug` → Retorna link/info de manual
- `POST /recommend` → Recomenda medidores com base nos parâmetros

## Como rodar

```bash
npm install
npm start
