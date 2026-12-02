import "./login.css";
import { useState } from "react";
import { toast } from "react-toastify";

const Login = () =>{

    const handleLogin = (e) => {
        e.preventDefault();
        toast.warn("Login not implemented yet!")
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
                <form>
                    <label htmlFor="file">
                        {avatar.url ? <img src={avatar.url} alt="Profile" /> : <img src="./avatar.png" alt="Profile" />}
                        Upload a Profile Picture
                    </label>
                    <input type="file" id="file" style={{ display: "none" }} onChange={handleAvatarChange} />
                    <input type="text" placeholder="Username" />
                    <input type="text" placeholder="Email" />
                    <input type="password" placeholder="Password" />
                    <button>Sign Up</button>
                </form>
            </div>



            
        </div>
    )
}

export default Login