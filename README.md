# Larissa Tirabassi — portfólio editorial

A edição atual reúne 24 projetos em cinco editorias. O Caderno de eventos, em `/projetos/eventos/`, aproxima a cobertura da Expo Print, do Ativa Laser Day, do Laser Experience Brasil e do encontro com o Sebrae.

## Executar

Na pasta do projeto, com Node.js 22.13 ou superior e pnpm 11, instale as dependências e inicie a prévia:

    pnpm install --frozen-lockfile
    pnpm dev

Abra http://localhost:3000. Para conferir a versão estática de produção:

    pnpm lint
    pnpm typecheck
    pnpm build
    pnpm test
    pnpm start

O servidor local usa a pasta `out/` e aceita intervalos de bytes para os vídeos. Os testes usam a porta 4173 e Chrome instalado no Windows ou Chromium do Playwright (`pnpm exec playwright install chromium`).

## Publicação na Vercel
Importe o projeto somente após autorização e revisão de direitos de mídia, selecione Next.js, configure SITE_URL com a URL definitiva e use npm run build. Saída estática: out/. Não há banco de dados nem segredos. Os vídeos são locais; se crescerem, avalie hospedagem externa. Não foi realizado deploy.

## Manutenção
Edite src/content/stories.json e media.json mantendo slugs, créditos e caminhos. Use WebP e MP4 otimizados; preserve originais fora de public. Consulte CONTENT.md, DESIGN.md e AGENTS.md.
## Leitura interativa
Os livros e revistas locais permitem folhear em 3D arrastando as páginas com o mouse ou toque, voltar ao estado inicial ao soltar antes do limite, usar setas e ampliar a página. Testes adicionais: node scripts/book-review.mjs e node scripts/drag-review.mjs, com o servidor local iniciado.

A paleta está em src/app/palette.css. As origens das novas peças e fotografias estão em [Acervo de eventos](docs/acervo-eventos.md). As capturas desta edição estão em [Validação visual](docs/validation/paleta-eventos/).
