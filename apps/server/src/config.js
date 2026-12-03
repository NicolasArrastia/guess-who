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

export const MODES = ['guess', 'impostor', 'spy', 'questions', 'cards']
export const MIN_ROUND_PLAYERS = 3
export const MIN_CARDS_PLAYERS = 2
export const LIST_KINDS = ['words', 'places', 'questions', 'comments', 'prompts']
export const LIST_MAX_ENTRIES = 1000
export const LIST_MAX_CHARS = 200
export const IMPORT_MAX_CHARS = 200_000
export const TURN_SECONDS = [15, 30, 45, 60, 90, 120]

export const PROMPT_ASSIGNMENTS = ['order', 'target', 'open']
export const PROMPT_CONTENTS = ['questions', 'comments', 'mixed']

export const CARD_TIMERS = [0, 30, 60, 90, 120]
export const CARD_TIE_RULES = ['both', 'none']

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

/* Questions mode draws one entry at random. The text stays exactly as written:
   the UI language never translates game content. */
export const QUESTIONS = [
  '¿Cuál fue tu primera impresión de mí?',
  '¿Qué es lo primero que notaste de la persona de tu derecha?',
  '¿Cuál es el recuerdo más raro que tenés de esta mesa?',
  '¿A quién de acá llamarías a las 3 de la mañana?',
  '¿Qué canción define tu semana?',
  '¿Cuál es el talento más inútil que tenés?',
  '¿Qué cosa te da vergüenza ajena?',
  'Si tuvieras que cambiar de vida con alguien de acá, ¿con quién?',
  '¿Cuál fue la última mentira que dijiste?',
  '¿Qué opinás de mí en una sola palabra?',
  '¿Cuál es tu teoría más absurda sobre el grupo?',
  '¿Qué es lo más impulsivo que hiciste este año?',
  '¿A quién le contarías un secreto y a quién nunca?',
  '¿Qué serie podrías ver mil veces?',
  '¿Cuál es el mejor consejo que te dieron?',
  '¿Qué te irrita de una persona en la primera cita?',
  '¿Cuál es tu miedo más irracional?',
  '¿Qué harías con 24 horas sin consecuencias?',
  '¿Quién de acá sobreviviría menos en un apocalipsis?',
  '¿Cuál es tu posesión más preciada sin valor?',
  '¿Qué pregunta te incomoda que te hagan?',
  '¿Cuál es el halago que más te cuesta aceptar?',
  '¿Qué canción te da ganas de llorar?',
  '¿A quién de acá le pedirías ayuda en una emergencia?',
  '¿Qué costumbre tuya te gustaría borrar?',
  '¿Cuál es la mejor compra que hiciste?',
  '¿Qué es lo más tonto que discutiste?',
  '¿Qué personaje de ficción te representa?',
  '¿Cuál es tu plan secreto para el futuro?',
  '¿Qué te gustaría que todos supieran de vos?',
  '¿A quién elegirías como compañero de viaje?',
  '¿Qué es lo más lindo que hiciste por alguien?',
  '¿Cuál es tu opinión impopular?',
  '¿Qué te hace sentir orgulloso?',
  '¿Qué es lo primero que mirás en alguien?',
  '¿Cuál fue tu último ataque de risa?',
  '¿Qué cosa nunca probarías aunque te paguen?',
  '¿Cuál es tu ritual antes de dormir?',
  '¿Qué te gustaría aprender este año?',
  '¿A quién de acá te gustaría conocer más?',
]

export const COMMENTS = [
  'Contá una anécdota vergonzosa que nunca hayas contado.',
  'Imitá a alguien de la llamada hasta que adivinen quién es.',
  'Confesá algo que hayas hecho y no te arrepentís.',
  'Describí a la persona de tu izquierda con una canción.',
  'Mandá un mensaje de voz cantando el estribillo de una canción.',
  'Contá tu peor cita en treinta segundos.',
  'Hacé una predicción sobre cada persona de la mesa.',
  'Contá un secreto inofensivo que nadie acá sepa.',
  'Imitá el sonido de un animal y que el resto adivine.',
  'Elegí a alguien y contale algo que admirás de esa persona.',
  'Contá la historia detrás de tu foto más vieja.',
  'Hacé una lista de tres cosas que llevarías a una isla desierta.',
  'Confesá una manía que tengas cuando estás solo.',
  'Contá algo que te dio miedo y hoy te da risa.',
  'Hablá durante veinte segundos sobre lo primero que se te ocurra.',
  'Imitá a un famoso y que el resto lo adivine.',
  'Contá el sueño más raro que recuerdes.',
  'Hacé una declaración dramática sobre la última serie que viste.',
  'Elegí a alguien y mencioná tres cosas que te caen bien de esa persona.',
  'Contá una mentira que hayas dicho y salió bien.',
  'Ponete un apodo y explicá por qué.',
  'Describí tu día como si fuera una película.',
  'Contá qué harías si mañana no tuvieras que trabajar.',
  'Hacé una promesa absurda para la próxima semana.',
  'Contá la última vez que lloraste de risa.',
  'Imitá a la persona que tenés a tu derecha hablando de su día.',
  'Contá una tradición familiar rara.',
  'Confesá qué app usás más y por qué.',
  'Hacé un brindis de diez segundos para la llamada.',
  'Contá qué superpoder elegirías y para qué.',
  'Describí tu lugar favorito sin decir el nombre.',
  'Contá qué canción pondrías si entraras a una fiesta.',
  'Hacé una mini reseña de la llamada hasta ahora.',
  'Contá qué consejo le darías a tu yo de hace un año.',
  'Elegí a alguien y hagan una apuesta absurda.',
  'Contá qué te comprarías con diez mil pesos ahora mismo.',
  'Imitá un audio de WhatsApp de tu mamá.',
  'Contá la peor combinación de comida que probaste.',
  'Hacé una lista de tres cosas que nunca harías.',
  'Contá qué querés que pase antes de que termine el año.',
]

/* Cards Against Humanity prompt cards. The blank marker is ____ and stays
   visible so players know where their answer goes. */
export const PROMPT_CARDS = [
  'Lo peor para llevar a una boda es ____.',
  'Nadie esperaba que ____ apareciera en la fiesta.',
  'Mi superpoder inútil sería ____.',
  'La peor excusa para llegar tarde es ____.',
  'El ingrediente secreto de mi familia es ____.',
  'En mi funeral quiero que suene ____.',
  'La próxima tendencia viral será ____.',
  'Lo más peligroso para hacer en una primera cita es ____.',
  'Cuando me preguntan por mi plan a futuro, respondo ____.',
  'La razón por la que me echaron del trabajo fue ____.',
  'Lo que más miedo me da del espacio exterior es ____.',
  'Mi nuevo emprendimiento consiste en vender ____.',
  'El verdadero motivo de la extinción de los dinosaurios fue ____.',
  'Lo primero que haría si fuera invisible es ____.',
  'Mi táctica infalible para ligar es ____.',
  'La peor cosa para encontrar en la sopa es ____.',
  'El nombre de mi banda tributo sería ____.',
  'Lo que nunca falta en mi heladera es ____.',
  'La excusa perfecta para cancelar un plan es ____.',
  'Si tuviera que elegir un arma para un apocalipsis, elegiría ____.',
  'Lo más incómodo de quedarse dormido en una fiesta es ____.',
  'El regalo más decepcionante que recibí fue ____.',
  'La nueva ley que debería existir prohíbe ____.',
  'Lo que realmente pasa en una reunión de vecinos es ____.',
  'Mi técnica de relajación consiste en ____.',
  'El peor lugar para una primera cita es ____.',
  'Lo que mi terapeuta nunca entendió es ____.',
  'El próximo sabor de helado que va a fracasar es ____.',
  'La razón por la que no me invitan más a las fiestas es ____.',
  'Lo más valiente que hice esta semana fue ____.',
  'Mi plan para escapar de una conversación incómoda es ____.',
  'El verdadero significado de la vida es ____.',
  'Lo que le pediría a un genio es ____.',
  'La peor forma de romper una amistad es ____.',
  'El secreto mejor guardado de mi familia es ____.',
  'Lo que nunca debería decirle a mi jefe es ____.',
  'Mi contribución a la humanidad será ____.',
  'La próxima moda que todos van a copiar es ____.',
  'Lo más raro que hice por amor fue ____.',
  'El título de mi autobiografía sería ____.',
]

/* Host-editable room settings, mirrored to every client through the state broadcast. */
export const defaultSettings = () => ({
  turnClock: { enabled: false, seconds: 60 },
  questions: { assignment: 'order', content: 'mixed' },
  cards: { allowSelfVote: false, tieRule: 'both', timer: 0 },
  lists: { publicAdd: false },
})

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
