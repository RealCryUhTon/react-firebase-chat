import "./addUser.css"
import {db} from "../../../../lib/firebase"
import {collection, query, where, setDoc, doc, getDocs, getDoc, arrayUnion} from "firebase/firestore"
import { useState } from "react"
import { useUserStore } from "../../../../lib/userStore"
import { toast } from "react-toastify"

const AddUser = () =>{
    const [user, setUser] = useState(null)
    const {currentUser} = useUserStore()
    const handleSearch = async (e) =>{
        e.preventDefault()
        const formData = new FormData(e.target)
        const username = formData.get("username")

        try{
            const userRef = collection(db, "users")

            const q = query(userRef, where("username", "==", username))
            const querySnapshot = await getDocs(q)

            if(!querySnapshot.empty){
                const foundUser = querySnapshot.docs[0].data()
                setUser(foundUser.id === currentUser.id ? null : foundUser)
                if (foundUser.id === currentUser.id) toast.error("You cannot add yourself.")
            } else {
                setUser(null)
                toast.error("User not found.")
            }

        }catch(error){
            console.log(error)
        }
    }


    const handleAdd = async ()=>{
        const chatRef = collection(db, "chats")
        if (!user?.id || !currentUser?.id) return

        try{
            const newChatRef = doc(chatRef)
            const currentChatsSnap = await getDoc(doc(db, "userchats", currentUser.id))
            const currentChats = currentChatsSnap.data()?.chats || []

            if (currentChats.some((chat) => chat.receiverId === user.id)) {
                toast.info("You already have a chat with this user.")
                return
            }

            await setDoc(newChatRef,{
                createdAt: new Date(),
                messages: [],
            })

            await setDoc(doc(db, "userchats", user.id), {
                chats: arrayUnion({
                    chatId: newChatRef.id,
                    lastMessage: "",
                    receiverId: currentUser.id,
                    updatedAt: Date.now()
                })
            }, { merge: true })

            await setDoc(doc(db, "userchats", currentUser.id), {
                chats: arrayUnion({
                    chatId: newChatRef.id,
                    lastMessage: "",
                    receiverId: user.id,
                    updatedAt: Date.now()
                })
            }, { merge: true })

            toast.success("User added.")

        }catch(error){
            console.log(error)
        }
    }


    return(
        <div className="addUser">

            <form onSubmit={handleSearch}>
                <input type="text" placeholder="Username" name = "username"/>
                <button>Search</button>
            </form>
            {user && <div className="user">
                <div className="detail">
                    <img src={user.avatar || "./avatar.png"} alt="Profile" />
                    <span>{user.username}</span>
                </div>
                <button onClick={handleAdd}>Add User</button>
            </div>}
            
        </div>
        
    )
}

export default AddUser
