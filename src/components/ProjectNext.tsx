import Link from 'next/link';
import Photo from './Photo';
import {href,type Project} from '../content/catalog';
export default function ProjectNext({next}:{next:Project}){return <Link className="project-next-preview" href={href(next)} data-project-transition={next.slug}><div><span className="micro">CONTINUE EXPLORANDO / PRÓXIMO PROJETO</span><h2>{next.title}</h2><span className="next-arrow" aria-hidden="true">↗</span></div><div className="next-image"><Photo photo={next.cover}/></div></Link>}