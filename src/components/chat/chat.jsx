import "./chat.css"
import EmojiPicker from "emoji-picker-react"
import { arrayUnion, doc, getDoc, onSnapshot, updateDoc } from "firebase/firestore"
import { useEffect, useRef, useState } from "react"
import { db } from "../../lib/firebase"
import { useChatStore } from "../../lib/chatStore"
import { useUserStore } from "../../lib/userStore"
import { toast } from "react-toastify"

const Chat = () => {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState("")
  const [chat, setChat] = useState()

  const { chatId, user, isCurrentUserBlocked, isRecevierBlocked } = useChatStore()
  const { currentUser } = useUserStore()
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [chat?.messages])

  useEffect(() => {
    if (!chatId) return

    const unSub = onSnapshot(doc(db, "chats", chatId), (res) => {
      setChat(res.data())
    })

    return () => {
      unSub()
    }
  }, [chatId])

  const handleEmoji = (e) => {
    setText((prev) => prev + e.emoji)
    setOpen(false)
  }

  const handleImage = (e) => {
    toast.error("Images not supported!")
  }

  const handleSend = async () => {
    if (text.trim() === "") return

    const currentText = text
    setText("")

    try {
      await updateDoc(doc(db, "chats", chatId), {
        messages: arrayUnion({
          senderId: currentUser.id,
          text: currentText,
          createdAt: new Date(),
        }),
      })

      const userIDs = [currentUser.id, user.id]

      await Promise.all(
        userIDs.map(async (id) => {
          const userChatsRef = doc(db, "userchats", id)
          const userChatsSnapshot = await getDoc(userChatsRef)

          if (userChatsSnapshot.exists()) {
            const userChatsData = userChatsSnapshot.data()
            const chatIndex = userChatsData.chats.findIndex(
              (c) => c.chatId === chatId
            )

            userChatsData.chats[chatIndex].lastMessage = currentText
            userChatsData.chats[chatIndex].isSeen =
              id === currentUser.id ? true : false
            userChatsData.chats[chatIndex].updatedAt = Date.now()

            await updateDoc(userChatsRef, {
              chats: userChatsData.chats,
            })
          }
        })
      )
    } catch (error) {
      console.log(error)
      setText(currentText) // Restore typed message if sending failed
      toast.error(error.message)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && text.trim() !== "") {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    /*TOP SECTION*/
    <div className="chat">
      <div className="top">
        <div className="user">
          <img src={user?.avatar || "./avatar.png"} alt="" />
          <div className="texts">
            <span>{user?.username || "Jane Doe"}</span>
            <p>
              Lorem ipsum dolor sit amet, consectetur adipisicing elit. Assumenda
              ut culpa minus odit fuga. Minima tempora nemo sit, soluta officiis
              cum, officia est saepe sunt et asperiores, molestias non excepturi.
            </p>
          </div>
        </div>
        <div className="icons">
          <img src="./info.png" alt="" />
        </div>
      </div>

      {/* CENTER SECTION / MAIN CHAT */}
      <div className="center">
        {chat?.messages?.map((message, index) => (
          <div
            className={
              message.senderId === currentUser?.id ? "message own" : "message"
            }
            key={message?.createdAt?.seconds || index}
          >
            <img src="./avatar.png" alt="" />
            <div className="texts">
              {message.img && <img src={message.img} alt="" />}
              <p>{message.text}</p>
              <span>{/*message.createdAt*/}</span>
            </div>
          </div>
        ))}

        <div ref={endRef} />
      </div>

      {/* BOTTOM SECTION */}
      <div className="bottom">
        <div className="icons">
          <img src="./img.png" alt="" onClick={handleImage} />
        </div>

        <input
          type="text"
          placeholder={
            isCurrentUserBlocked || isRecevierBlocked
              ? "Unable to Send Message"
              : "Send a message!"
          }
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isCurrentUserBlocked || isRecevierBlocked}
        />

        <div className="emote">
          <img
            src="./emoji.png"
            alt=""
            onClick={() => setOpen((prev) => !prev)}
          />

          <div className="picker">
            <EmojiPicker open={open} onEmojiClick={handleEmoji} />
          </div>
        </div>

        <button
          className="sendButton"
          onClick={handleSend}
          disabled={isCurrentUserBlocked || isRecevierBlocked}
        >
          Send
        </button>
      </div>
    </div>
  )
}

export default Chat
