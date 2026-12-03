import { fileURLToPath } from 'node:url'

export const PORT = Number(process.env.PORT) || 3001
export const DIST = fileURLToPath(new URL('../../client/dist/', import.meta.url))

export const MAX_TEXT = 200
export const MAX_IMAGE_CHARS = 1_500_000
export const IMAGE_PATTERN = /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/

export const AVATARS = ['🐸', '🦊', '🐼', '🐯', '🦁', '🐨', '🐵', '🦉', '🐙', '🦄', '🐝', '🐬']

export const GRADIENTS = [
  'linear-gradient(135deg,#f87171,#ef4444)',
  'linear-gradient(135deg,#fb923c,#f97316)',
  'linear-gradient(135deg,#fbbf24,#f59e0b)',
  'linear-gradient(135deg,#a3e635,#84cc16)',
  'linear-gradient(135deg,#34d399,#10b981)',
  'linear-gradient(135deg,#22d3ee,#06b6d4)',
  'linear-gradient(135deg,#60a5fa,#3b82f6)',
  'linear-gradient(135deg,#a78bfa,#8b5cf6)',
  'linear-gradient(135deg,#f472b6,#ec4899)',
]

export const MODES = ['guess', 'impostor', 'spy']
export const MIN_ROUND_PLAYERS = 3
export const LIST_KINDS = ['words', 'places']
export const LIST_MAX_ENTRIES = 1000
export const LIST_MAX_CHARS = 40
export const IMPORT_MAX_CHARS = 200_000
export const TURN_SECONDS = [15, 30, 45, 60, 90, 120]

/* Round secrets for the impostor / spy rounds, shown to the honest players as-is.
   Entries are plain Spanish strings: the UI language setting never translates them. */
export const WORDS = [
  'gato', 'perro', 'elefante', 'tigre', 'conejo', 'delfín', 'águila', 'rana', 'caballo', 'león',
  'mono', 'búho', 'oso', 'zorro', 'ratón', 'jirafa', 'serpiente', 'tiburón', 'pingüino', 'koala',
  'mariposa', 'abeja', 'tortuga', 'araña', 'ciervo', 'dinosaurio', 'dragón', 'unicornio',
  'pizza', 'pan', 'leche', 'queso', 'manzana', 'plátano', 'fresa', 'uva', 'sandía', 'tomate',
  'huevo', 'arroz', 'pollo', 'pescado', 'hamburguesa', 'helado', 'chocolate', 'café', 'jugo',
  'agua', 'fuego', 'nieve', 'lluvia', 'sol', 'luna', 'estrella', 'nube', 'hielo', 'arena',
  'volcán', 'cascada', 'árbol', 'flor', 'roca', 'río', 'océano', 'isla', 'montaña', 'desierto',
  'casa', 'escuela', 'hospital', 'oficina', 'biblioteca', 'fábrica', 'mochila', 'cuchara', 'tenedor', 'cuchillo',
  'plato', 'vaso', 'botella', 'llave', 'teléfono', 'libro', 'silla', 'mesa', 'ventana', 'puerta',
  'reloj', 'zapato', 'sombrero', 'pelota', 'guitarra', 'cámara', 'computadora', 'dinero', 'tren', 'avión',
  'bicicleta', 'coche', 'barco', 'vela', 'espejo', 'lápiz', 'paraguas', 'globo', 'cohete', 'cactus',
  'faro', 'puente', 'torre', 'música', 'película', 'regalo', 'fiesta', 'juguete', 'bruja', 'mago',
  'mano', 'cabeza', 'corazón', 'oreja', 'nariz', 'boca',
]

export const PLACES = [
  'playa', 'aeropuerto', 'hospital', 'escuela', 'restaurante', 'supermercado', 'cine', 'biblioteca', 'parque', 'zoológico',
  'museo', 'hotel', 'banco', 'granja', 'camping', 'montaña', 'isla', 'estación de tren', 'estadio', 'circo',
  'parque de atracciones', 'estación espacial', 'submarino', 'desierto', 'bosque', 'ciudad', 'comisaría', 'iglesia', 'boda', 'concierto',
  'casa embrujada', 'ártico', 'jungla', 'castillo', 'teatro', 'casino', 'peluquería', 'puerto', 'mercado', 'panadería',
  'laboratorio', 'observatorio', 'cementerio', 'catedral', 'embajada', 'ayuntamiento', 'túnel', 'costa', 'piscina', 'gimnasio',
  'discoteca', 'cueva', 'taberna', 'granero', 'huerto', 'duna', 'refugio de montaña', 'base lunar', 'tobogán', 'mercadillo',
]

/* Host-editable room settings, mirrored to every client through the state broadcast. */
export const defaultSettings = () => ({ turnClock: { enabled: false, seconds: 60 } })

export const sanitize = (value, max) =>
  String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, max)

export const sanitizeText = (value, max) =>
  String(value ?? '')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, max)

/* Keep order, drop case-insensitive repeats. */
export function dedupe(items) {
  const seen = new Set()
  return items.filter((item) => {
    const key = item.toLocaleLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
