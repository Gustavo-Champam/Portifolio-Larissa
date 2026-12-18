import type {Project} from '../content/catalog';
import Behind from './Behind';

export default function Process({p}:{p:Project}){
 const photos=p.images;
 const pages=p.pages||[];
 switch(p.slug){
  case 'figurinos-do-teatro-das-moncoes':
   return <Behind format="stage" pair={[photos[0],photos[1]]} labels={['Em cena','A figurinista']} copy="Na reportagem, acompanhei com meus colegas o caminho entre o ensaio e o palco. Rosemeire dos Reis observa como os atores se movem antes de vestir cada personagem. Aqui, você pode ver a figurinista e duas de suas criações em cena."/>;
  case 'revista-singular':
   return <Behind format="page" pair={[{...pages[21],alt:'Abertura da reportagem sobre o Protocolo Super-Bebê.'},{...pages[34],alt:'Coluna Educação financeira começa pelos seus sonhos.'}]} labels={['Reportagem','Coluna']} copy="Na Singular, cuidei da diagramação e escrevi em dois formatos. Na reportagem de capa, tratei do Protocolo Super-Bebê. Na coluna, escrevi sobre educação financeira. Abra o sumário visual para ir direto a cada texto."/>;
  case 'revista-cosmos':
   return <Behind format="page" pair={[p.cover,photos[0]]} labels={['Capa digital','Exemplar impresso']} copy="No primeiro semestre de Jornalismo, criei e editei a Cosmos. Desenhei o projeto gráfico em oito páginas. Aqui, coloquei a capa ao lado da fotografia da revista impressa."/>;
  case 'o-que-porto-feliz-me-conta':
   return <Behind format="page" pair={[pages[1],pages[3]]} labels={['A gruta','O poema']} copy="Ilustrei a paisagem da gruta e diagramei os versos que dão voz à cidade. Estas duas páginas mostram como a imagem e a poesia abrem o livreto."/>;
  case 'basquete':
   return <Behind pair={[photos[1],photos[2]]} labels={['Contraluz','Ginásio']} copy="Na quadra aberta, fotografei a silhueta no alto do salto. No ginásio, acompanhei de perto a marcação no jogo sub-19. Compare onde o olhar pousa em cada lance."/>;
  case 'cagado-da-serra':
   return <Behind pair={[photos[0],photos[1]]} labels={['Na trilha','No rio']} copy="Separei dois momentos da gravação. No primeiro, a câmera acompanha o caminho da equipe. No segundo, o microfone entra no enquadramento e revela como a entrevista foi feita dentro do rio."/>;
  case 'ativa-laser-day':
   return <Behind pair={[photos[0],photos[1]]} labels={['Palco','Plateia']} copy="Durante as apresentações, alternei a câmera entre quem estava com o microfone e quem acompanhava a conversa. Assim, registrei os dois lados do encontro."/>;
  case 'black-fiber':
   return <Behind pair={[photos[0],photos[3]]} labels={['Abertura','Oferta']} copy="Separei a primeira e a última lâmina do carrossel. A máquina abre a sequência. No encerramento, a oferta ganha destaque."/>;
  default:return null;
 }
}
