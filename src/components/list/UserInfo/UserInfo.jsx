import "./UserInfo.css"
import { useEffect, useState } from "react"
import { doc, updateDoc } from "firebase/firestore"
import { useUserStore } from "../../../lib/userStore"
import { auth, db } from "../../../lib/firebase"
import { toast } from "react-toastify"

const backgrounds = [
  {
    id: "bg",
    label: "Frost",
    image: "/bg.jpg",
  },
  {
    id: "bg1",
    label: "Artistic",
    image: "/bg1.jpg",
  },
  {
    id: "bg2",
    label: "Feather",
    image: "/bg2.jpg",
  },
]

const UserInfo = () => {
  const { currentUser } = useUserStore()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const backgroundId = currentUser?.background || "bg"

    const selectedBackground = backgrounds.find(
      (background) => background.id === backgroundId
    )

    document.body.style.backgroundImage = `url("${
      selectedBackground?.image || "/bg.jpg"
    }")`
  }, [currentUser?.background])

  const handleBackgroundChange = async (backgroundId) => {
    if (!currentUser?.id) return

    const selectedBackground = backgrounds.find(
      (background) => background.id === backgroundId
    )

    if (!selectedBackground) return

    const previousBackgroundId = currentUser.background || "bg"

    document.body.style.backgroundImage = `url("${selectedBackground.image}")`

    try {
      await updateDoc(doc(db, "users", currentUser.id), {
        background: backgroundId,
      })

      useUserStore.setState({
        currentUser: {
          ...currentUser,
          background: backgroundId,
        },
      })

      setMenuOpen(false)
      toast.success("Background updated.")
    } catch (error) {
      console.error(error)

      const previousBackground = backgrounds.find(
        (background) => background.id === previousBackgroundId
      )

      document.body.style.backgroundImage = `url("${
        previousBackground?.image || "/bg.jpg"
      }")`

      toast.error("Could not save background preference.")
    }
  }

  const handleLogout = async () => {
    try {
      await auth.signOut()
      toast.success("You have been logged out.")
    } catch (error) {
      console.error(error)
      toast.error("Could not log out.")
    }
  }

  return (
    <div className="userinfo">
      <div className="user">
        <img
          src={currentUser?.avatar || "./avatar.png"}
          alt="Profile"
        />

        <h2>{currentUser?.username}</h2>
      </div>

      <div className="icons">
        <button
          className="moreButton"
          onClick={() => setMenuOpen((previous) => !previous)}
          aria-label="Open customization menu"
        >
          <img src="./more.png" alt="" />
        </button>

        <button
          className="logout"
          onClick={handleLogout}
          aria-label="Log out"
        >
          <img src="./signout.png" alt="" />
        </button>

        {menuOpen && (
          <div className="customizationMenu">
            <h3>Choose Background</h3>

            {backgrounds.map((background) => (
              <button
                key={background.id}
                className={
                  currentUser?.background === background.id
                    ? "selected"
                    : ""
                }
                onClick={() =>
                  handleBackgroundChange(background.id)
                }
              >
                <img
                  src={background.image}
                  alt={`${background.label} preview`}
                />

                <span>{background.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default UserInfo