const BODIES = {
  round: {
    shape: <circle cx="40" cy="40" r="28" />,
    fx: 40,
    fy: 39,
    fs: 1,
  },
  pear: {
    shape: (
      <path d="M40 8c-11.5 0-20 8.6-20 20 0 6.7 2.8 10.4 2.8 14.2 0 5.1-6.8 9-6.8 16.8 0 7.8 10.2 12 24 12s24-4.2 24-12c0-7.8-6.8-11.7-6.8-16.8 0-3.8 2.8-7.5 2.8-14.2 0-11.4-8.5-20-20-20Z" />
    ),
    fx: 40,
    fy: 27.5,
    fs: 0.9,
  },
  token: {
    shape: <rect x="23" y="7" width="34" height="62" rx="17" />,
    fx: 40,
    fy: 28,
    fs: 0.95,
  },
  square: {
    shape: <rect x="13" y="15" width="54" height="51" rx="14" />,
    fx: 40,
    fy: 39,
    fs: 1.03,
  },
  drop: {
    shape: (
      <path d="M40 7c8 9 24 25 24 40 0 12-11 22-24 22S16 59 16 47c0-15 16-31 24-40Z" />
    ),
    fx: 40,
    fy: 43,
    fs: 1,
  },
  pillow: {
    shape: <rect x="8" y="20" width="64" height="42" rx="21" />,
    fx: 40,
    fy: 41,
    fs: 1,
  },
}

const FACES = {
  smile: (
    <>
      <circle className="avatar-ink" cx="-6" cy="-3.5" r="2.4" />
      <circle className="avatar-ink" cx="6" cy="-3.5" r="2.4" />
      <path className="avatar-line" d="M-6 5 Q0 10.6 6 5" />
    </>
  ),
  wink: (
    <>
      <circle className="avatar-ink" cx="-6" cy="-3.5" r="2.4" />
      <path className="avatar-line" d="M3.2 -4.3 Q6 -1.2 8.8 -4.3" />
      <path className="avatar-line" d="M-5 5.4 Q0.6 9.8 6 4.6" />
    </>
  ),
  surprise: (
    <>
      <circle className="avatar-ink" cx="-6" cy="-4" r="3" />
      <circle className="avatar-ink" cx="6" cy="-4" r="3" />
      <circle className="avatar-spark" cx="-5" cy="-5" r="0.9" />
      <circle className="avatar-spark" cx="7" cy="-5" r="0.9" />
      <ellipse className="avatar-ink" cx="0" cy="6.2" rx="3.2" ry="4" />
    </>
  ),
  serious: (
    <>
      <path className="avatar-line thin" d="M-9 -7.4 H-3 M3 -7.4 H9" />
      <circle className="avatar-ink" cx="-6" cy="-2.6" r="2.1" />
      <circle className="avatar-ink" cx="6" cy="-2.6" r="2.1" />
      <path className="avatar-line" d="M-5 6 H5" />
    </>
  ),
  glasses: (
    <>
      <circle className="avatar-ink" cx="-6.5" cy="-2.5" r="2" />
      <circle className="avatar-ink" cx="6.5" cy="-2.5" r="2" />
      <circle className="avatar-line ring" cx="-6.5" cy="-2.5" r="5.2" />
      <circle className="avatar-line ring" cx="6.5" cy="-2.5" r="5.2" />
      <path className="avatar-line ring" d="M-1.3 -2.5 H1.3" />
      <path className="avatar-line" d="M-5 6 Q0 10 5 6" />
    </>
  ),
  cat: (
    <>
      <path className="avatar-line" d="M-9 -2.2 Q-6 -6 -3 -2.2 M3 -2.2 Q6 -6 9 -2.2" />
      <path className="avatar-ink" d="M-1.2 1.4 L1.2 1.4 L0 3 Z" />
      <path className="avatar-line" d="M0 3 Q-3 6.6 -6 4.6 M0 3 Q3 6.6 6 4.6" />
      <path
        className="avatar-line whisker"
        d="M-10 2.6 L-14 2 M-10 5 L-13.6 5.8 M10 2.6 L14 2 M10 5 L13.6 5.8"
      />
    </>
  ),
}

const COLORS = ['coral', 'mandarina', 'miel', 'lima', 'menta', 'turquesa', 'cielo', 'lavanda', 'rosa']

export const AVATAR_DEFAULTS = {
  bodies: Object.keys(BODIES),
  faces: Object.keys(FACES),
  colors: COLORS,
}

export function toneClass(color) {
  return `tone-${COLORS.includes(color) ? color : 'coral'}`
}

export function AvatarDefs() {
  return (
    <svg className="avatar-defs" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="avatar-paper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--paper)" />
          <stop offset="1" stopColor="var(--paper-2)" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function Avatar({ avatar, className = '' }) {
  const body = BODIES[avatar?.body] ?? BODIES.round
  const face = FACES[avatar?.face] ?? FACES.smile
  return (
    <svg className={`avatar-svg ${className}`} viewBox="0 0 80 80" aria-hidden="true" focusable="false">
      <g className="avatar-paper">{body.shape}</g>
      <g transform={`translate(${body.fx} ${body.fy}) scale(${body.fs})`}>{face}</g>
    </svg>
  )
}
