export function BrandMark({ className = 'brand-mark' }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="brand-ink" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f8dda6" />
          <stop offset="0.75" stopColor="#e8a33d" />
        </linearGradient>
      </defs>
      <path
        fill="url(#brand-ink)"
        fillRule="evenodd"
        d="M18 7H46A11 11 0 0 1 57 18V38A11 11 0 0 1 46 49H27L16 57.5V49H18A11 11 0 0 1 7 38V18A11 11 0 0 1 18 7ZM19 28A4.5 4.5 0 0 1 28 28ZM36 28A4.5 4.5 0 0 1 45 28ZM20 33H44C44 41.5 39 47 32 47C25 47 20 41.5 20 33Z"
      />
    </svg>
  )
}
