export function BrandMark({ className = 'brand-mark' }) {
  return (
    <span className={className} aria-hidden="true">
      <svg viewBox="0 0 64 64" focusable="false">
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M18 7H46A11 11 0 0 1 57 18V38A11 11 0 0 1 46 49H27L16 57.5V49H18A11 11 0 0 1 7 38V18A11 11 0 0 1 18 7ZM19 28A4.5 4.5 0 0 1 28 28ZM36 28A4.5 4.5 0 0 1 45 28ZM20 33H44C44 41.5 39 47 32 47C25 47 20 41.5 20 33Z"
        />
      </svg>
    </span>
  )
}
