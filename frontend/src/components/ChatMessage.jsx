import { Bot, UserRound } from 'lucide-react'
export default function ChatMessage({ role, content }) {
  const user = role === 'user'
  return <div className={`chat-message ${user ? 'from-user' : 'from-assistant'}`}><div className="message-avatar">{user ? <UserRound size={16}/> : <Bot size={16}/>}</div><div className="message-content"><span>{user ? 'You' : 'AI Assistant'}</span><p>{content}</p></div></div>
}
