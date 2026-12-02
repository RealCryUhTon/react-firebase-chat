import List from './components/list/list'
import Chat from './components/chat/chat'
import Detail from './components/detail/detail'
import Login from './components/login/login'
import Notif from './components/notif/notif'

const App = () => {
  const user = false

  return (

    <div className='container'>
      {
        user ? (
      <>
        <List />
        <Chat />
        <Detail />
      </>
        ) : (
        <Login />
      )}
      <Notif />
    </div>
  )
}

export default App