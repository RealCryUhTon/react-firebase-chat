import "./login.css";
import { useState } from "react";
import { toast } from "react-toastify";
import {createUserWithEmailAndPassword} from "firebase/auth"
import { auth, db } from "../../lib/firebase";
import {setDoc, doc} from "firebase/firestore"

const Login = () =>{

    const handleLogin = (e) => {
        e.preventDefault();
        toast.warn("Login not implemented yet!")
    }

    const handleRegister = async (e) => {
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

            toast.success(`Account created for ${username}! \n You can now log in!  `)


        } catch (error) {
            toast.error(error.message)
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
                    <input type="text" placeholder="Email" />
                    <input type="password" placeholder="Password" />
                    <button>Log In</button>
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
                    <button>Sign Up</button>
                </form>
            </div>



            
        </div>
    )
}

export default Login