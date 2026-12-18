import type {Picture} from '../content/catalog';
import Photo from './Photo';

const arc = 'M62 222 Q287 -67 459 149 Q472 167 483 206';

export default function BasketballCut({previous, reverse, finish}: {
  previous: Picture;
  reverse: boolean;
  finish: () => void;
}) {
  return <span className="shot-cut" aria-hidden="true" onAnimationEnd={e => {
    if (e.currentTarget === e.target) finish();
  }}>
    <span className="shot-negative"><Photo photo={{...previous, alt: ''}} eager/></span>
    <svg className="shot-diagram sport-trajectory" viewBox="0 0 600 300" fill="none">
      <g transform={reverse ? 'translate(600 0) scale(-1 1)' : undefined}>
        <path className="shot-chalk" d={arc} pathLength="1"/>
        <g className="shot-hoop" strokeLinejoin="round">
          <path className="shot-board" d="M500 101V150H484"/>
          <g className="shot-net">
            <path d="M438 150L446 177Q460 181 473 177L483 150 M446 150L459 178L475 150 M438 151L450 165L461 151L473 165L483 151"/>
          </g>
          <ellipse cx="460" cy="150" rx="23" ry="3.3" className="shot-rim"/>
        </g>
        <g className="shot-ball" style={{offsetPath: `path("${arc}")`}}>
          <g className="shot-spin" stroke="#542935" strokeWidth="1.3" fill="#ffba83">
            <circle r="8.5"/><path fill="none" d="M-8.5 0h17M0 -8.5v17M-6 -6Q1 0 -6 6M6 -6Q-1 0 6 6"/>
          </g>
        </g>
      </g>
    </svg>
  </span>;
}
