import { useState } from 'react'
import LaunchScreen from './components/LaunchScreen'
import ChatMode from './components/ChatMode'
import DebateMode from './components/DebateMode'

export default function App() {
  const [mode, setMode] = useState(null)

  return (
    <div className="app">
      {mode === null && <LaunchScreen onSelect={setMode} />}
      {mode === 'chat' && <ChatMode onBack={() => setMode(null)} />}
      {mode === 'debate' && <DebateMode onBack={() => setMode(null)} />}
    </div>
  )
}
