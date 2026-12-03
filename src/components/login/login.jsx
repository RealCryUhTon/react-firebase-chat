import "./login.css";
import { useState } from "react";
import { toast } from "react-toastify";
import {createUserWithEmailAndPassword, signInWithEmailAndPassword} from "firebase/auth"
import { auth, db } from "../../lib/firebase";
import {setDoc, doc} from "firebase/firestore"

const Login = () =>{

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.target);
        const {email, password} = Object.fromEntries(formData)

        try{
            const res = await signInWithEmailAndPassword(auth, email, password)
            toast.success(`Successfully logged in!`)
        } catch (error) {
            toast.error(error.message)
        } finally {
            setLoading(false);
        }
    }

    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {
        setLoading(true);
        e.preventDefault();
        const formData = new FormData(e.target);
        const {username, email, password} = Object.fromEntries(formData)

        try{

            const res = await createUserWithEmailAndPassword(auth, email, password)

            await setDoc(
                doc(db, "users", res.user.uid),
                {
                    username,
                    email,
                    id: res.user.uid,
                    blocked: [],
                }
            )

            await setDoc(
                doc(db, "userChats", res.user.uid),
                {
                    chats: []
                }
            )

            toast.success(`Account created for ${username}! \n You can now log in!  `)
            e.target.reset()


        } catch (error) {
            toast.error(error.message)
        }finally{
            setLoading(false)
        }
    }

    const [avatar, setAvatar] = useState({
        file:null,
        url:""
    })

    const handleAvatarChange = (e) => {
        if(e.target.files[0]){
        const file = e.target.files[0];
        setAvatar({
            file: file,
            url: URL.createObjectURL(file)
        });
    }
};

    return(
        <div className="login">

            <div className="item">
                <h2>Sign In</h2>
                <form onSubmit={handleLogin}>
                    <input type="text" placeholder="Email" name="email" />
                    <input type="password" placeholder="Password" name="password" />
                    <button disabled={loading}>{loading ? "Loading" : "Log In"}</button>
                </form>
            </div>

            <div className="seperator" />


            <div className="item">
                <h2>Create an Account</h2>
                <form onSubmit={handleRegister}>
                    <label htmlFor="file">
                        {avatar.url ? <img src={avatar.url} alt="Profile" /> : <img src="./avatar.png" alt="Profile" />}
                        Upload a Profile Picture
                    </label>
                    <input type="file" id="file" style={{ display: "none" }} onChange={handleAvatarChange} />
                    <input type="text" placeholder="Username" name="username" />
                    <input type="text" placeholder="Email" name="email" />
                    <input type="password" placeholder="Password" name="password" />
                    <button disabled={loading}>{loading ? "Loading" : "Sign Up"}</button>
                </form>
            </div>



            
        </div>
    )
}

export default Login