# Portfólio de Giovane Almeida (duYn)

Site estático em Next.js (App Router, `output: 'export'`), publicado em https://du-yyn.github.io.

## Rodar no computador

Requer Node 20.9 ou mais novo (o deploy usa Node 22).

```bash
npm ci            # instala as dependências do package-lock.json
npm run dev       # servidor de desenvolvimento em http://127.0.0.1:3410
npm run build     # gera o site estático na pasta out/
npm start         # serve a pasta out/ em http://127.0.0.1:3410 para pré-visualizar
```

Outros comandos: `npm run lint` (ESLint) e `npm run typecheck` (TypeScript).

## Onde fica cada coisa

- `src/content/`: todo o texto do site, em dados tipados (hero, cases, princípios, stack, reconhecimentos).
- `src/components/`: uma pasta ou arquivo por seção; os diagramas SVG ficam em `src/components/diagrams/`.
- `src/app/globals.css`: as cores, a escala tipográfica e a grade, como variáveis CSS.

## Publicar

1. Crie no GitHub o repositório `du-YYn/du-YYn.github.io` (público).
2. Envie este projeto para a branch `main` desse repositório.
3. Em Settings > Pages > Build and deployment, escolha Source: GitHub Actions.
4. O workflow `.github/workflows/deploy.yml` roda a cada push na `main` (ou à mão, pela aba Actions): instala, gera o `out/` e publica.

O site é servido na raiz do domínio, por isso o `next.config.ts` não usa `basePath`. O arquivo `public/.nojekyll` impede o GitHub Pages de ignorar a pasta `_next/`.
