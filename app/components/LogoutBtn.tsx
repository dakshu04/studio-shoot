"use client"
import { signOut } from "next-auth/react";
export default function LogoutBtn() {
    const handleLogout = () => {
    console.log("signout btn clicked")
    signOut(); // relative URL works if NEXTAUTH_URL is set
    //TODO: redirect to "/" not working
  };
    return (
        <div>
            <button
          onClick={handleLogout}
          className="px-6 py-3 bg-red-500 hover:bg-red-600 rounded-lg transition-colors duration-200"
        >
          Logout
        </button>
        </div>
    )
}