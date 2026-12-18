export const entrances = {
  'figurinos-do-teatro-das-moncoes': ['theater', 'Ateliê de figurinos'],
  'revista-singular': ['print', 'Revista Singular'],
  'revista-cosmos': ['cosmos', 'Cinturão de Órion'],
  'o-que-porto-feliz-me-conta': ['booklet', 'Porto Feliz em versos'],
  'esporotricose-em-sorocaba': ['press', 'Reportagem de saúde'],
  'cinema-na-estacao-paula-souza': ['projection', 'Cinema na estação'],
  'tribuna-das-moncoes': ['broadsheet', 'Tribuna das Monções'],
  'anjos-das-perucas': ['weave', 'Registro documental'],
  'hicampi': ['stack', 'Publicações do HiCampi'],
  'fotografia-de-campanha': ['contact', 'Encontros de campanha'],
  'basquete': ['basketball', 'Basquete em dois tempos'],
  'anime-arts': ['anime', 'Anime Arts'],
  'fazenda-ipanema': ['darkroom', 'Paisagem da Fazenda Ipanema'],
  'ativa-laser': ['laser', 'Campanhas Ativa Laser'],
  'assecex': ['dispatch', 'Comunicação em comércio exterior'],
  'endomarketing': ['notice', 'Comunicação interna'],
  'cagado-da-serra': ['film', 'Registros de campo'],
  'videos-para-instagram': ['vertical', 'Vídeos verticais'],
  'paineis-de-led': ['led', 'Painel da Expo Print'],
  'catalogo-ativa-laser': ['catalogue', 'Catálogo de equipamentos'],
  'ativa-laser-day': ['events', 'Fotografia de evento'],
  'laser-experience-brasil': ['scan', 'Demonstração de equipamento'],
  'encontro-sebrae': ['diptych', 'Encontro com o Sebrae'],
  'black-fiber': ['panels', 'Campanha Black Fiber'],
} as const;
export type Entrance = (typeof entrances)[keyof typeof entrances];
export type Theme = Entrance[0];
export function entranceFor(slug: string): readonly [Theme, string] {
  return Object.hasOwn(entrances, slug) ? entrances[slug as keyof typeof entrances] : ['contact', 'Acervo fotográfico'];
}
