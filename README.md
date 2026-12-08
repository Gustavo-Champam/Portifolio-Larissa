# Larissa Tirabassi — portfólio editorial
Portfólio estático com Next.js, React e TypeScript. Requisitos: Node.js e gerenciador de pacotes pnpm (lockfile existente). No diretório do projeto, execute:

    corepack pnpm install --frozen-lockfile
    npm run dev

Produção local:

    npm run lint
    npm run typecheck
    npm run build
    npm test
    npm start

Acesse http://localhost:3000. O build gera out/ e sitemap/robots. O teste usa Chrome instalado no Windows ou Chromium do Playwright (npx playwright install chromium), porta 4173 e salva capturas e relatório em docs/validation/.

## Publicação na Vercel
Importe o projeto somente após autorização e revisão de direitos de mídia, selecione Next.js, configure SITE_URL com a URL definitiva e use npm run build. Saída estática: out/. Não há banco de dados nem segredos. Os vídeos são locais; se crescerem, avalie hospedagem externa. Não foi realizado deploy.

## Manutenção
Edite src/content/stories.json e media.json mantendo slugs, créditos e caminhos. Use WebP e MP4 otimizados; preserve originais fora de public. Consulte CONTENT.md, DESIGN.md e AGENTS.md.
## Leitura interativa
Os livros e revistas locais permitem folhear em 3D arrastando as páginas com o mouse ou toque, voltar ao estado inicial ao soltar antes do limite, usar setas e ampliar a página. Testes adicionais: node scripts/book-review.mjs e node scripts/drag-review.mjs, com o servidor local iniciado.
