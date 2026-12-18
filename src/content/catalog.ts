import mediaData from './media.json';
import storiesData from './stories.json';

export const categories = ['Jornalismo', 'Audiovisual', 'Fotografia', 'Design', 'Marketing'] as const;
export type Category = (typeof categories)[number];
export type Picture = {src:string; width:number; height:number; alt:string; thumb?:string; source?:string; caption?:string};
export type Film = {src:string;poster:string;width:number;height:number;title:string};
export type Resource = {label:string;url:string};
export type Project = {slug:string;title:string;category:Category;year?:number|string;date?:string;vehicle?:string;headline?:string;description:string;summary?:string;collection?:string;participation?:string;credits?:string;cover:Picture;images:Picture[];series?:{title:string;images:Picture[]}[];videos?:Film[];links?:Resource[];documents?:Resource[];pages?:Picture[];featured?:boolean;source?:string};
type MediaGroup = {title:string;category:Category;description:string;summary?:string;collection?:string;credit?:string;year?:number|string;cover:Picture;images:Picture[];series?:{title:string;images:Picture[]}[];videos?:Film[];participation?:string};
const media = Object.entries(mediaData as unknown as Record<string,MediaGroup>).map(([slug,group]) => ({...group, slug,credits:group.credit}));
const sunset = ['O jogo visto de longe, com o sol baixo atrás da quadra.', 'Jogadores disputam uma bola sob a cesta, em silhueta.', 'Um jogador se inclina no contraluz da quadra ao entardecer.'].map((alt,i)=>({src:'/capa/quadra-'+(i+1)+'.webp',width:1500,height:1000,alt}));
export const quadra:Project = {slug:'quadra-ao-entardecer',title:'Quadra ao entardecer',category:'Fotografia',description:'O sol se põe atrás da tabela enquanto o jogo continua. Três fotografias acompanham os gestos dos jogadores, do plano aberto ao instante da disputa pela bola.',cover:sunset[1],images:sunset,credits:'Acervo fotográfico do portfólio de Larissa Tirabassi.'};
export const projects:Project[] = [...storiesData as unknown as Project[], ...media.map(p=>p.slug==="basquete"?{...p,images:[...p.images,...quadra.images]}:p)];
export const href = (project:Pick<Project,'slug'>) => '/projetos/'+project.slug+'/';
export const filterHref = (category:Category) => '/projetos/categoria/'+category.toLowerCase()+'/';
export const profile = {name:'Larissa Tirabassi',email:'tirabassi.larissaeduarda@gmail.com',whatsapp:'https://wa.me/5515991188110',linkedin:'https://www.linkedin.com/in/larissatirabassi/'};
export const siteUrl = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://'+process.env.VERCEL_PROJECT_PRODUCTION_URL : undefined);

export function cursorFor(p:Project){
 return p.pages?.length?'Folhear':p.videos?.length?'Assistir':p.category==='Jornalismo'?'Ler':'Explorar';
}

export function projectAction(p:Project){
 const base=href(p);
 if(p.slug==='basquete')return {url:base+'#sequencia-basquete',label:'Ver sequência fotográfica'};
 if(p.pages?.length)return {url:base+'#folhear',label:'Folhear edição'};
 if(p.videos?.length)return {url:base+'#videos',label:'Assistir ao vídeo'};
 if(p.category==='Fotografia')return {url:base+'#galeria',label:'Explorar fotografias'};
 if(p.category==='Design'&&p.links?.length)return {url:base+'#publicacao',label:'Ver publicação'};
 if(p.category==='Jornalismo')return {url:base,label:'Ler reportagem'};
 return {url:base,label:'Ver projeto'};
}