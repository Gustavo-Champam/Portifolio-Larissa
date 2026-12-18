import Preview from './Preview';
import Link from 'next/link';
import { Project, href, cursorFor,projectAction } from '../content/catalog';
import Photo from './Photo';

export default function Card({ p, lead = false }: { p: Project; lead?: boolean }) {
  const action=projectAction(p);
  const landscape = p.cover.width >= p.cover.height;
  const kind = p.category === 'Audiovisual' ? 'video'
    : p.category === 'Fotografia' || (landscape && p.category === 'Jornalismo') ? 'photo' : 'document';
  return (
    <article className={'card' + (lead ? ' lead' : '')} data-kind={kind} data-orientation={landscape ? 'landscape' : 'portrait'}>
      <Link href={href(p)} data-project-transition={p.slug} data-cursor={cursorFor(p)}>
        <div className="card-img"><Photo photo={p.cover} small/>{!!p.videos?.length&&<Preview slug={p.slug}/>}</div>
        <div className="card-byline micro">{p.category}{p.year && ' / ' + p.year}</div>
        <h3>{p.title}</h3>
        <p>{p.summary || p.description}</p>
        {action.url===href(p)&&<span className="card-action" aria-hidden="true">{action.label}</span>}
      </Link>
      {action.url!==href(p)&&<Link className="card-action" href={action.url}>{action.label}</Link>}
    </article>
  );
}
