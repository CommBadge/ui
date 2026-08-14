import type { TicketMessage as TicketMessageType } from '../types'

interface Props {
  message: TicketMessageType
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleString()
}

export function TicketMessage({ message }: Props) {
  return (
    <div className={`ticket-msg ${message.is_admin ? 'ticket-msg--admin' : 'ticket-msg--user'}`}>
      <div className="ticket-msg__header">
        <span className="ticket-msg__name">{message.display_name}</span>
        {message.is_admin && <span className="badge badge--admin">Staff</span>}
        <span className="ticket-msg__time">{formatTime(message.created_at)}</span>
      </div>
      <p className="ticket-msg__body">{message.content}</p>
    </div>
  )
}
