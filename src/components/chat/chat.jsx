import "./chat.css"
import EmojiPicker from "emoji-picker-react"
import {
  arrayUnion,
  doc,
  getDoc,
  onSnapshot,
  updateDoc,
} from "firebase/firestore"
import { useEffect, useRef, useState } from "react"
import { db } from "../../lib/firebase"
import { useChatStore } from "../../lib/chatStore"
import { useUserStore } from "../../lib/userStore"
import { toast } from "react-toastify"

const getAvatarPath = (avatar) => {
  if (!avatar) return "/avatar.png"

  if (avatar.startsWith("/") || avatar.startsWith("./")) {
    return avatar
  }

  return `/${avatar}`
}

const Chat = () => {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState("")
  const [chat, setChat] = useState(null)

  const {
    chatId,
    user,
    isCurrentUserBlocked,
    isRecevierBlocked,
  } = useChatStore()

  const { currentUser } = useUserStore()
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [chat?.messages])

  useEffect(() => {
    if (!chatId) {
      setChat(null)
      return
    }

    const unsubscribe = onSnapshot(
      doc(db, "chats", chatId),
      (snapshot) => {
        setChat(snapshot.data() || null)
      },
      (error) => {
        console.error(error)
        toast.error("Unable to load this chat.")
      }
    )

    return () => {
      unsubscribe()
    }
  }, [chatId])

  const handleEmoji = (emojiData) => {
    setText((previousText) => previousText + emojiData.emoji)
    setOpen(false)
  }

  const handleImage = () => {
    toast.error("Images not supported!")
  }

  const handleSend = async () => {
    if (
      text.trim() === "" ||
      !chatId ||
      !currentUser?.id ||
      !user?.id
    ) {
      return
    }

    const currentText = text.trim()
    setText("")

    try {
      await updateDoc(doc(db, "chats", chatId), {
        messages: arrayUnion({
          senderId: currentUser.id,
          text: currentText,
          createdAt: new Date(),
        }),
      })

      const userIds = [currentUser.id, user.id]

      await Promise.all(
        userIds.map(async (id) => {
          const userChatsRef = doc(db, "userchats", id)
          const userChatsSnapshot = await getDoc(userChatsRef)

          if (!userChatsSnapshot.exists()) return

          const userChatsData = userChatsSnapshot.data()
          const chats = userChatsData.chats || []

          const updatedChats = chats.map((chatItem) => {
            if (chatItem.chatId !== chatId) {
              return chatItem
            }

            return {
              ...chatItem,
              lastMessage: currentText,
              isSeen: id === currentUser.id,
              updatedAt: Date.now(),
            }
          })

          await updateDoc(userChatsRef, {
            chats: updatedChats,
          })
        })
      )
    } catch (error) {
      console.error(error)
      setText(currentText)
      toast.error(error.message)
    }
  }

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      handleSend()
    }
  }

  const messagingDisabled =
    isCurrentUserBlocked || isRecevierBlocked

  return (
    <div className="chat">
      <div className="top">
        <div className="user">
          <img
            src={getAvatarPath(user?.avatar)}
            alt={`${user?.username || "User"} avatar`}
          />

          <div className="texts">
            <span>{user?.username || "Jane Doe"}</span>

            <p>
              Lorem ipsum dolor sit amet, consectetur adipisicing elit.
              Assumenda ut culpa minus odit fuga.
            </p>
          </div>
        </div>

        <div className="icons">
          <img src="./info.png" alt="Chat information" />
        </div>
      </div>

      <div className="center">
        {chat?.messages?.map((message, index) => {
          const isOwnMessage =
            message.senderId === currentUser?.id

          const avatarPath = isOwnMessage
            ? getAvatarPath(currentUser?.avatar)
            : getAvatarPath(user?.avatar)

          return (
            <div
              className={
                isOwnMessage ? "message own" : "message"
              }
              key={
                `${message.senderId}-${
                  message.createdAt?.seconds || index
                }`
              }
            >
              <img
                src={avatarPath}
                alt="Message sender avatar"
              />

              <div className="texts">
                {message.img && (
                  <img
                    src={message.img}
                    alt="Attached media"
                  />
                )}

                <p>{message.text}</p>

                <span>
                  {/* Message timestamp can be added here */}
                </span>
              </div>
            </div>
          )
        })}

        <div ref={endRef} />
      </div>

      <div className="bottom">
        <div className="icons">
          <img
            src="./img.png"
            alt="Send image"
            onClick={handleImage}
          />
        </div>

        <input
          type="text"
          placeholder={
            messagingDisabled
              ? "Unable to Send Message"
              : "Send a message!"
          }
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          disabled={messagingDisabled}
        />

        <div className="emote">
          <img
            src="./emoji.png"
            alt="Choose emoji"
            onClick={() => setOpen((previous) => !previous)}
          />

          <div className="picker">
            <EmojiPicker
              open={open}
              onEmojiClick={handleEmoji}
            />
          </div>
        </div>

        <button
          className="sendButton"
          onClick={handleSend}
          disabled={messagingDisabled}
        >
          Send
        </button>
      </div>
    </div>
  )
}

export default Chat