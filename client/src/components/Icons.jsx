const base = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const Paw = (p) => (
  <svg {...base} fill="currentColor" stroke="none" {...p}>
    <ellipse cx="6" cy="9" rx="2.2" ry="2.8" /><ellipse cx="10" cy="5.5" rx="2.2" ry="2.8" />
    <ellipse cx="14.5" cy="5.5" rx="2.2" ry="2.8" /><ellipse cx="18.5" cy="9" rx="2.2" ry="2.8" />
    <path d="M12.2 11c-3.2 0-6.2 3.6-6.2 6.3 0 2 1.6 2.9 3.2 2.5 1.2-.3 2-.8 3-.8s1.8.5 3 .8c1.6.4 3.2-.5 3.2-2.5 0-2.7-3-6.3-6.2-6.3z" />
  </svg>
);
export const Search = (p) => <svg {...base} {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>;
export const Heart = ({ filled, ...p }) => (
  <svg {...base} fill={filled ? 'currentColor' : 'none'} {...p}>
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z" />
  </svg>
);
export const Bag = (p) => <svg {...base} {...p}><path d="M5 8h14l-1.2 12H6.2z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>;
export const User = (p) => <svg {...base} {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>;
export const Close = (p) => <svg {...base} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>;
export const Chevron = ({ dir = 'right', ...p }) => (
  <svg {...base} {...p} style={{ transform: { left: 'rotate(180deg)', down: 'rotate(90deg)', right: 'none' }[dir] }}>
    <path d="m9 6 6 6-6 6" />
  </svg>
);
export const Menu = (p) => <svg {...base} {...p}><path d="M4 7h16M4 12h16M4 17h16" /></svg>;
export const Truck = (p) => <svg {...base} {...p}><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></svg>;
