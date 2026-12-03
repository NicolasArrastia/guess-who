const FLAGS = {
  en: (
    <svg viewBox="0 0 60 30" aria-hidden="true">
      <path d="M0 0h60v30H0z" fill="#012169" />
      <path d="M0 0l60 30M60 0L0 30" stroke="#fff" strokeWidth="6" />
      <path d="M0 0l60 30M60 0L0 30" stroke="#C8102E" strokeWidth="4" />
      <path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10" />
      <path d="M30 0v30M0 15h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  ),
  es: (
    <svg viewBox="0 0 60 30" aria-hidden="true">
      <path d="M0 0h60v30H0z" fill="#aa151b" />
      <path d="M0 7.5h60v15H0z" fill="#f1bf00" />
    </svg>
  ),
}

export function Flag({ lang, className = '' }) {
  return <span className={`flag ${className}`}>{FLAGS[lang] ?? FLAGS.en}</span>
}
