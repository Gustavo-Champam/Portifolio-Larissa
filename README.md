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

O leitor guarda a última página de cada edição no navegador. Na Singular, as páginas internas dependem do FlipHTML5. Os números dos atalhos no sumário seguem a ordem das folhas no leitor, incluindo a capa.

## Capa, mídia e compartilhamento

A identidade visual usa as variáveis de src/app/raspberry.css. As interações desta edição estão em src/app/atelier.css. As comparações de processo em Process.tsx usam material do acervo e preservam a atribuição dos trabalhos coletivos.

As prévias em public/previews são trechos curtos, sem áudio, carregados por interação ou visibilidade. O telão oferece uma versão de 960 × 540 até 800 px de largura e uma de 1280 × 720 em telas maiores.

Após trocar capas ou títulos, execute `node scripts/cards.mjs` para atualizar os cartões de 1200 × 630 em public/share. Configure SITE_URL antes da compilação para que links de compartilhamento, sitemap e imagens apontem para o domínio público correto.
