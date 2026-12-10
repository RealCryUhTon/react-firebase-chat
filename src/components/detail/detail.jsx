import { arrayRemove, arrayUnion, doc, updateDoc } from "firebase/firestore"
import { useChatStore } from "../../lib/chatStore"
import { useUserStore } from "../../lib/userStore"
import "./detail.css"
import { db } from "../../lib/firebase"
import { toast } from "react-toastify"

const Detail = () => {
  const { user, isCurrentUserBlocked, isRecevierBlocked, changeBlock } = useChatStore()
  const { currentUser } = useUserStore()

  const handleBlock = async () => {
    if (!user || !currentUser?.id) return
    const userDocRef = doc(db, "users", currentUser.id)

    try {
      await updateDoc(userDocRef, {
        blocked: isCurrentUserBlocked ? arrayRemove(user.id) : arrayUnion(user.id),
      })
      changeBlock()
      toast.success(isCurrentUserBlocked ? "User Unblocked!" : "User Blocked!")
    } catch (error) {
      console.log(error)
      toast.error(error.message)
    }
  }

  return (
    <div className="detail">
      <div className="user">
        <img src={user?.avatar || "./avatar.png"} alt="" />
        <h2>{user?.username}</h2>
        <button onClick={handleBlock}>
          {isCurrentUserBlocked
            ? "Unblock User"
            : "Block User"}
        </button>
      </div>
    </div>
  )
}

export default Detail
