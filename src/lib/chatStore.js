import {create} from "zustand"
import { useUserStore } from "./userStore"

export const useChatStore = create((set) => ({
    chatId: null,
    user: null,
    isCurrentUserBlocked: false,
    isRecevierBlocked: false,
    changeChat: (chatId, user)=>{
        const {currentUser} = useUserStore.getState()
        const currentUserBlocked = Array.isArray(currentUser?.blocked)
            && currentUser.blocked.includes(user?.id)
        const receiverBlocked = Array.isArray(user?.blocked)
            && user.blocked.includes(currentUser?.id)

        if(currentUserBlocked){
            return set({
                chatId,
                user,
                isCurrentUserBlocked: true,
                isRecevierBlocked: receiverBlocked,
            })
        }
        return set({
            chatId,
            user,
            isCurrentUserBlocked: false,
            isRecevierBlocked: receiverBlocked,
        })
    },

    changeBlock:()=>{
        set((state) => {
            if (!state.user) return state

            const { currentUser } = useUserStore.getState()
            const blocked = Array.isArray(currentUser?.blocked)
                ? currentUser.blocked
                : []
            const isBlocked = !state.isCurrentUserBlocked
            const nextBlocked = isBlocked
                ? [...new Set([...blocked, state.user.id])]
                : blocked.filter((id) => id !== state.user.id)

            useUserStore.setState({
                currentUser: currentUser
                    ? { ...currentUser, blocked: nextBlocked }
                    : currentUser,
            })

            return {
                ...state,
                isCurrentUserBlocked: isBlocked,
            }
        })
    },
    
}))
