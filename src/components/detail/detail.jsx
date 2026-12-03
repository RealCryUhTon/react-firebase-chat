import { arrayRemove, arrayUnion, doc, updateDoc } from "firebase/firestore"
import { useChatStore } from "../../lib/chatStore"
import { useUserStore } from "../../lib/userStore"
import "./detail.css"
import { db } from "../../lib/firebase"
import { toast } from "react-toastify"

const Detail = () => {
  // Added changeBlock here
  const { user, isCurrentUserBlocked, isRecevierBlocked, changeBlock } = useChatStore()
  const { currentUser } = useUserStore()

  const handleBlock = async () => {
    if (!user) return
    const userDocRef = doc(db, "users", currentUser.id)

    try {
      await updateDoc(userDocRef, {
        blocked: isRecevierBlocked ? arrayRemove(user.id) : arrayUnion(user.id),
      })
      changeBlock()
      toast.success(isRecevierBlocked ? "User Unblocked!" : "User Blocked!")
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
        <button onClick={handleBlock} disabled={isCurrentUserBlocked}>
          {isCurrentUserBlocked
            ? "Unable to Message User"
            : isRecevierBlocked
            ? "User Blocked"
            : "Block User"}
        </button>
      </div>
    </div>
  )
}

export default Detail
