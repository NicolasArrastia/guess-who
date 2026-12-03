export const MODES = [
  { id: 'guess', icon: 'mask', label: 'mode.guess', hint: 'mode.guessHint' },
  { id: 'impostor', icon: 'search', label: 'mode.impostor', hint: 'mode.impostorHint' },
  { id: 'spy', icon: 'eye', label: 'mode.spy', hint: 'mode.spyHint' },
  { id: 'questions', icon: 'message', label: 'mode.questions', hint: 'mode.questionsHint' },
  { id: 'cards', icon: 'cards', label: 'mode.cards', hint: 'mode.cardsHint' },
]

export const PROMPT_ASSIGNMENTS = [
  { id: 'order', label: 'config.assignment.order', note: 'config.assignment.orderNote' },
  { id: 'target', label: 'config.assignment.target', note: 'config.assignment.targetNote' },
  { id: 'open', label: 'config.assignment.open', note: 'config.assignment.openNote' },
]

export const PROMPT_CONTENTS = [
  { id: 'questions', label: 'config.content.questions' },
  { id: 'comments', label: 'config.content.comments' },
  { id: 'mixed', label: 'config.content.mixed' },
]

export const CARD_TIE_OPTIONS = [
  { id: 'both', label: 'config.tie.both' },
  { id: 'none', label: 'config.tie.none' },
]

export const CARD_TIMER_OPTIONS = [
  { value: 0, label: 'config.timer.none' },
  { value: 30, label: '30s' },
  { value: 60, label: '60s' },
  { value: 90, label: '90s' },
  { value: 120, label: '120s' },
]
