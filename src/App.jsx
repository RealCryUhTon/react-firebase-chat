import List from './components/list/list'
import Chat from './components/chat/chat'
import Detail from './components/detail/detail'
import Login from './components/login/login'
import Notif from './components/notif/notif'
import {onAuthStateChanged} from "firebase/auth"
import { auth } from './lib/firebase'
import { useEffect } from 'react'
import { useUserStore } from './lib/userStore'
import { useChatStore } from './lib/chatStore'

const App = () => {
  const {currentUser, isLoading, fetchUserInfo} = useUserStore()
  const {chatId} = useChatStore()

  useEffect(() => {
    const unSub = onAuthStateChanged(auth, (user) => {
      fetchUserInfo(user?.uid)
    })
    return () => {
      unSub()
    }
  }, [fetchUserInfo])

  if (isLoading) return <div className="loading">Loading...</div>

  return (

    <div className='container'>
      {
        currentUser ? (
      <>
        <List />
        {chatId && <Chat />}
        {chatId && <Detail />}
      </>
        ) : (
        <Login />
      )}
      <Notif />
    </div>
  )
}

export default App