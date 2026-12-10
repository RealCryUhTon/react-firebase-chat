import "./login.css"
import { useState } from "react"
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth"
import { auth, db } from "../../lib/firebase"
import { setDoc, doc } from "firebase/firestore"
import { toast } from "react-toastify"

const avatars = [
  { id: "avatar.png", image: "/avatar.png" },
  { id: "avatar1.png", image: "/avatar1.png" },
  { id: "avatar2.png", image: "/avatar2.png" },
  { id: "avatar3.png", image: "/avatar3.png" },
  { id: "avatar4.png", image: "/avatar4.png" },
  { id: "avatar5.png", image: "/avatar5.png" },
  { id: "avatar6.png", image: "/avatar6.png" },
  { id: "avatar7.png", image: "/avatar7.png" },
]

const Login = () => {
  const [loading, setLoading] = useState(false)
  const [selectedAvatar, setSelectedAvatar] = useState("avatar.png")

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.target)
    const { email, password } = Object.fromEntries(formData)

    try {
      await signInWithEmailAndPassword(auth, email, password)
      toast.success("Successfully logged in!")
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.target)
    const { username, email, password } = Object.fromEntries(formData)

    try {
      const res = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      )

      await setDoc(doc(db, "users", res.user.uid), {
        username,
        email,
        id: res.user.uid,
        blocked: [],
        background: "bg1",
        avatar: `/${selectedAvatar}`,
      })

      await setDoc(doc(db, "userchats", res.user.uid), {
        chats: [],
      })

      toast.success("Account created successfully!")
      e.target.reset()
      setSelectedAvatar("avatar.png")
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSplash = () => {
    window.open(
      "https://github.com/RealCryUhTon/react-firebase-chat/blob/starter/README.md",
      "_blank",
      "noopener,noreferrer"
    )
  }

  return (
    <div className="login">
      <div className="splash">
        <button onClick={handleSplash}>
          <img src="./favicon.png" alt="Look at the Source Code" />
        </button>
      </div>

      <div className="item">
        <h2>Sign In</h2>

        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="Email"
            name="email"
            required
          />

          <input
            type="password"
            placeholder="Password"
            name="password"
            required
          />

          <button disabled={loading}>
            {loading ? "Loading" : "Log In"}
          </button>
        </form>
      </div>

      <div className="seperator" />

      <div className="item">
        <h2>Create an Account</h2>

        <form onSubmit={handleRegister}>
          <h3>Choose an Avatar</h3>

          <div className="avatarPresets">
            {avatars.map((avatar) => (
              <button
                key={avatar.id}
                type="button"
                className={
                  selectedAvatar === avatar.id
                    ? "avatarOption selected"
                    : "avatarOption"
                }
                onClick={() => setSelectedAvatar(avatar.id)}
              >
                <img
                  src={avatar.image}
                  alt={`Choose ${avatar.id}`}
                />
              </button>
            ))}
          </div>

          <input
            type="text"
            placeholder="Username"
            name="username"
            required
          />

          <input
            type="email"
            placeholder="Email"
            name="email"
            required
          />

          <input
            type="password"
            placeholder="Password"
            name="password"
            required
          />

          <button disabled={loading}>
            {loading ? "Loading" : "Sign Up"}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Login