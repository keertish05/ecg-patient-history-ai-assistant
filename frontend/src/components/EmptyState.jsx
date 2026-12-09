import { Inbox } from 'lucide-react'
export default function EmptyState({ title='Nothing to display', message='Data will appear here when it is available from the backend.' }) {
  return <div className="empty-state"><div><Inbox size={22}/></div><strong>{title}</strong><span>{message}</span></div>
}
