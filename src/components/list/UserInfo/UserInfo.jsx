import "./UserInfo.css"

const UserInfo = () => {
  return (
    <div className='userinfo'>

        <div className="user">
            <img src="./avatar.png" alt="" />
            <h2>John Doe</h2>
        </div>

        <div className="icons">
            <img src="./more.png" alt="" />
            <button className="logout">
              <img src="./signout.png" alt="" />
            </button>
        </div>
    </div>
  )
}

export default UserInfo