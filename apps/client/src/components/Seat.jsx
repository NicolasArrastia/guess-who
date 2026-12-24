import { Avatar, toneClass } from './Avatar.jsx'
import { Icon } from './Icon.jsx'

export function Seat({
  player,
  isMe,
  active,
  spotlight,
  targetable,
  score,
  myVote,
  held,
  over,
  voters,
  voterNames,
  position,
  title,
  onClick,
}) {
  return (
    <button
      className={`seat ${isMe ? 'me' : ''} ${active ? 'turn-active' : ''} ${spotlight ? 'spotlight' : ''} ${targetable ? 'targetable' : ''} ${myVote ? 'my-vote vote-mark' : ''} ${over ? 'over' : ''}`}
      type="button"
      style={{ left: position.left, top: position.top }}
      data-player-id={player.id}
      title={title}
      aria-label={title}
      onClick={onClick}
    >
      <span className={`seat-avatar ${toneClass(player.avatar?.color)}`}>
        <Avatar avatar={player.avatar} />
        {player.admin ? (
          <span className="seat-badge crown" aria-hidden="true">
            <Icon name="crown" size={12} />
          </span>
        ) : null}
        {held ? (
          <span className="seat-badge held" aria-hidden="true">
            <Icon name="card" size={12} />
          </span>
        ) : null}
        {voters > 0 ? (
          <span className="seat-badge votes" title={voterNames}>
            {voters}
          </span>
        ) : null}
        {score !== null && score > 0 ? (
          <span className="seat-badge score" title={`${score}`}>
            <Icon name="star" size={10} />
            {score}
          </span>
        ) : null}
      </span>
      <span className="seat-name">{player.username}</span>
      {active ? <span className="turn-pointer" aria-hidden="true" /> : null}
    </button>
  )
}
