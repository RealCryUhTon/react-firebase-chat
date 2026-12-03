import "./UserInfo.css"
import { useUserStore } from "../../../lib/userStore"
import { auth } from "../../../lib/firebase"
import {toast} from "react-toastify"

const UserInfo = () => {

const {currentUser} = useUserStore()

  return (
    <div className='userinfo'>

        <div className="user">
            <img src={currentUser.avatar || "./avatar.png"} alt="" 
            /*due to the inability to store media, accounts default to the placeholder avatar*/ /> 
            <h2>{currentUser.username}</h2>
        </div>

        <div className="icons">
            <img src="./more.png" alt="" />
            <button className="logout" onClick={() => {
                auth.signOut();
                toast.success("You have been logged out.");
            }}>
              <img src="./signout.png" alt="" />
            </button>
        </div> 
    </div>
  )
}

export default UserInfo