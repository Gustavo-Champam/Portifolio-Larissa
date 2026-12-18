import type {Project} from '../content/catalog';
const cases:Record<string,{goal:string;work:string;delivery:string}>={
 'ativa-laser':{goal:'Apresentar equipamentos de corte e gravação a laser em campanhas comerciais.',work:'Criei peças gráficas para as campanhas de Natal e ABRILhante seu negócio.',delivery:'Anúncios e peças para comunicação digital, com foco nos equipamentos.'},
 'assecex':{goal:'Comunicar temas de comércio exterior para públicos profissionais.',work:'Criei conteúdos, programei publicações e acompanhei as interações no LinkedIn e Instagram.',delivery:'Peças sobre transporte, acordos comerciais e financiamento para exportadores.'},
 'endomarketing':{goal:'Comunicar iniciativas e informações relevantes para a equipe.',work:'Trabalhei com peças de comunicação interna da Ativa Laser.',delivery:'Campanha de doação de sangue, homenagem do Dia da Mulher e guia da credencial do Sesc.'},
 'black-fiber':{goal:'Apresentar a linha Fiber na campanha de Black Friday.',work:'Reuni a sequência visual da campanha, do equipamento à apresentação da oferta.',delivery:'Carrossel de quatro lâminas disponível no acervo.'}
};
export default function CaseNotes({project}:{project:Project}){
 const c=cases[project.slug];if(!c)return null;
 return <section className="case-notes"><span className="micro">POR TRÁS DO TRABALHO / COMUNICAÇÃO</span><h2>Do objetivo à <em>entrega.</em></h2><div className="case-grid"><div><h3>01 / OBJETIVO</h3><p>{c.goal}</p></div><div><h3>02 / MINHA ATUAÇÃO</h3><p>{c.work}</p></div><div><h3>03 / MATERIAIS</h3><p>{c.delivery}</p></div></div></section>
}