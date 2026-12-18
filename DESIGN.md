# Sistema visual
Conceito: revista viva. Cormorant Garamond para manchetes, DM Sans para texto e monospace do sistema para créditos. Papel #f7f5ee, marinho #0d2c48, tinta #1d3040, azul #426d8c, linhas #bdc8c8. A marca circular e assinatura LT são artes originais preservadas.
Capa em perspectiva com fotografia de basquete, jornal e revista reais; navegação por capas, parallax leve e movimento de entrada por sessão. Alternância de papel e marinho; grades assimétricas e páginas detalhadas. Animações CSS e IntersectionObserver, sem scroll hijacking, com prefers-reduced-motion. Ver docs/referencia.md para a análise prévia da referência.
## Edição II — revisão de direção de arte
Capa com cinco camadas reais (fotografia, revista, jornal, vídeo e campanha), montagem progressiva e dispersão sincronizada ao scroll. Paleta base alinhada ao briefing: #09274C, #4F7A9A, #D4E2EB, #F5F2EB e #182432. Manifesto monumental, cinco capítulos numerados com linguagem própria (imprensa, cinema, folha de contato, publicações físicas e estúdio de comunicação). Capas completas preservadas nos mockups. Layouts internos específicos por categoria e transição de folheamento. CSS de revisão em src/app/edition.css; componentes Hero e Chapters. Capturas com animações habilitadas em docs/validation/edition2.

## Edição III — referência de vídeo
A referência de 29,77 segundos foi analisada em quadros a cada dois segundos. A sequência observada é abertura com marca, composição escura de trabalhos flutuantes, manchete central, manifesto claro, cartões inclinados, mosaico de projetos, peças de redes sociais e chamada de contato. A versão III traduz essa estrutura para azul-marinho, papel, tipografia serifada e marca original da Larissa. Hero com seis trabalhos flutuantes e dispersão com scroll, menu suspenso sticky, cinco cartões de áreas, mosaico clicável e coleção de peças sociais. Os cinco capítulos detalhados permanecem disponíveis. Não foi copiada a marca, paleta ou conteúdo de terceiros.

## Direção atual

A capa e os títulos usam bordô profundo (#400D19). Marsala (#76383F) marca ações e destaques tipográficos. Verde floresta (#293D2E) sustenta o caderno de eventos, a seleção de projetos e o encerramento. Verde musgo (#465146) dá contraste aos textos de apoio. Verde sálvia (#879683), oliva claro (#CDD2BB) e marrom acinzentado (#807868) organizam fundos, filetes e detalhes. Marfim (#F2EFE6) e champagne (#DFD7D0) dão continuidade ao papel do portfólio. Os nove valores estão centralizados em src/app/palette.css. As marcas, os cartazes e as fotografias conservam suas cores de origem.

O cartão horizontal de audiovisual acompanha a proporção 16:9 do pôster. A chamada de abertura fica abaixo do resumo. Em celulares pequenos, o arquivo passa a uma coluna para que o título e o texto sejam legíveis por inteiro.

## Revisão de identidade
A assinatura visível passa a ser tipográfica. Cabeçalho em marfim, faixa neutra e mosaico em verde floresta. Na exposição de basquete, a troca revela a fotografia a partir do aro enquanto a bola percorre um arco. Movimento reduzido desativa a transição.

## Paleta atual e movimento na quadra
Verde floresta #293D2E na capa e nos cadernos, grafite #202B29 nas molduras, marfim #F2EFE6 no papel e latão #605032 em detalhes de leitura. O favicon acompanha a capa. As cores das obras são preservadas. O passe entre fotos revela a próxima imagem por um recorte curvo com linhas de quadra. A direção acompanha o comando e a preferência por movimento reduzido desativa o efeito.

## Edição atual — molduras neutras
A capa e a sala de fotografia usam carvão #252626. No mosaico, papel areia #F4F2EC e passe-partout #E6E3DC separam a arte da tipografia verde. A série de basquete usa uma troca em três faixas, inspirada na rajada da câmera esportiva. A imagem seguinte é decodificada antes da animação. O mesmo seletor atende ao palco, à ampliação e à folha de contato.

## Edição framboesa — 09/12/2026
A revisão preserva as alterações locais anteriores, incluindo o acervo de 24 projetos, eventos corporativos, Assecex e textos em primeira pessoa. A paleta substitui a família verde por framboesa (#A62452), rosa claro (#F2C5D1), marfim (#F8F5EF) e carvão (#272427). A página inicial tem uma reportagem de abertura, seis projetos selecionados e um índice; os cinco módulos interativos foram movidos para as respectivas editorias. Links contextuais levam diretamente a vídeos, galerias e leitores. A galeria de basquete ganhou uma transição 3D com linhas de quadra, reversão de direção e suporte a movimento reduzido. Validação: ESLint, TypeScript, build, 34 rotas, 6 larguras, 180 caminhos de mídia, 9 interações gerais e testes específicos em 1440/390px (scripts/raspberry-review.mjs), sem erros registrados. As capturas estão em docs/validation/raspberry. Os testes visuais antigos que pressupõem todos os capítulos na capa não representam a nova estrutura. Não foram publicados novos arquivos no GitHub nem na Vercel; as peças do Drive ainda precisam de revisão final de direitos e créditos antes da publicação. Não foi confirmada a rede individual de publicação de cada peça da Assecex.

## Edição imersiva — experiências temáticas
Seis direções de movimento: quadra e trajetória de arremesso (basquete), órbitas (Cosmos), cortinas (Teatro das Monções), quadros de mangá (Anime Arts), visor e obturador (eventos) e feixe revelador (Ativa Laser). As fotografias e artes são as originais. CameraLab é um modelo procedural 3D em Three.js/WebGL, carregado sob demanda, com rotação por ponteiro, visor texturizado, disparo, zoom, áudio sintético opcional e modo leve sem WebGL. SharedMotion utiliza Web Animations para a transição do cartão ao projeto quando o destino está visível, com fallback de dissolução para destinos fora do quadro; GSAP/ScrollTrigger para parallax da reportagem de abertura. Mantidas as animações CSS e o scroll nativo; não foram adicionados Lenis, Motion ou React Three Fiber. A página Sobre apresenta percurso e competências; o PDF resumido foi produzido com os fatos do acervo, sem datas de emprego ou métricas inventadas. Quatro estudos de caso de marketing usam as descrições existentes. Testes: scripts/immersive-review.mjs e scripts/camera-final.mjs; capturas em docs/validation/immersive. Preservadas alterações não commitadas anteriores; nenhum push ou deploy nesta etapa.

## Capa de portfólio e ensaio da quadra · dezembro de 2026

O nome da autora abre a edição ao lado de uma obra do acervo. A moldura de papel marfim reúne fotografia, título, link do projeto e navegação por três capas. As folhas em rosa e framboesa prolongam a cor da assinatura. Em telas estreitas, a obra fica abaixo da apresentação. O visitante controla cada troca.

Na sequência de basquete, uma trajetória desenhada liga a bola ao aro. A rede reage à passagem da bola e a foto seguinte se revela. A troca se adapta à direção da navegação e à preferência por movimento reduzido. A abertura da reportagem usa um deslocamento discreto ligado à rolagem nos navegadores com suporte. [Referência técnica do MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline/view)
## Entradas dos projetos

Cada projeto tem uma abertura sobre sua própria capa. Em Figurinos do Teatro das Monções, um molde ilustrativo se abre para revelar o retrato de Rosemeire dos Reis. Na Singular, duas passagens de cor se alinham sobre a arte original. A Cosmos usa o cinturão de Órion e o livreto de Porto Feliz mostra uma folha interna. As aberturas começam quando a obra entra no campo de visão e podem ser revistas por botão. A preferência por movimento reduzido apresenta a capa estática.

O mapeamento por projeto está em src/content/entrances.ts. A imagem e o título no arquivo abrem a apresentação. Os links de leitura, galeria e vídeo vão direto ao conteúdo.
## Leitura de Cosmos e Porto Feliz

No computador e no celular, o leitor mostra uma página por vez. A dobra acompanha a altura do mouse ou do toque, com o mesmo verso translúcido e o mesmo tempo de virada. A sombra acompanha a dobra e desaparece quando a folha assenta. O gesto horizontal permite avançar, recuar ou devolver a folha. As setas, a ampliação e a rolagem vertical continuam disponíveis.