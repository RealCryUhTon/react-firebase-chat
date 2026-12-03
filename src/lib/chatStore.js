import {create} from "zustand"
import {doc, getDoc} from "firebase/firestore"
import { db } from "./firebase"
import { useUserStore } from "./userStore"

export const useChatStore = create((set) => ({
    chatId: null,
    user: null,
    isCurrentUserBlocked: false,
    isRecevierBlocked: false,
    changeChat: (chatId, user)=>{
        const {currentUser} = useUserStore.getState()
        //check if user is blocked
        if(currentUser.blocked.includes(currentUser.id)){
            return set({
                chatId,
                user: null,
                isCurrentUserBlocked: true,
                isRecevierBlocked: false,                
            })
        }
        //check if recevier is blocked
        else if(currentUser.blocked.includes(user.id)){
            return set({
                chatId,
                user: user,
                isCurrentUserBlocked: false,
                isRecevierBlocked: true,                
            })
        }else{

        return set({
            chatId,
            user: user,
            isCurrentUserBlocked: false,
            isRecevierBlocked: false
        })
        }
    },

    changeBlock:()=>{
        set(state=>({
            ...state, 
            isRecevierBlocked: !state.isRecevierBlocked,
        }))
    },
    
}))