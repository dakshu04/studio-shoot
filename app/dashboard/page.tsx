"use client";

import { useEffect, useState } from "react";
import LinkedInHeadShot from "../components/LinkedInHeadShot";
import History from "../components/History";
import { Plus, User, User2 } from "lucide-react";
import { div } from "motion/react-client";
import LogoutBtn from "../components/LogoutBtn";


type Photo = {
  id: string;
  style: string;
  inputUrl: string;
  outputUrl: string;
  createdAt: string;
};

type UserInfo = {
  name: string;
  email: string;
  credits: number;
  plan: string;
  photos: Photo[];
};

export default function Dashboard() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true)
  const [activePage, setActivePage] = useState("linkedin-headshot");
  
  useEffect(() => {
    const fetchUser = async () => {
      const res = await fetch("/api/user-info");
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      }
      setLoading(false)
    };
    fetchUser();
  }, []);
  if(loading) {
    return <p>Loading......</p>
  }
  return (
     <div className="grid grid-cols-4 min-h-screen">
      {/* Left Sidebar */}
      <div className="col-span-1 bg-gray-900 text-white p-5">
        <div className="text-3xl font-bold mb-6">Logo</div>
        <button
          id="linkedin-headshot"
          className="hover:bg-slate-400 p-3 rounded-md block mb-2"
          onClick={() => setActivePage("linkedin-headshot")}
        >
          LinkedIn Headshot
        </button>
        <button
          id="history-btn"
          className="hover:bg-slate-400 p-3 pr-23 rounded-md block "
          onClick={() => setActivePage("history")}
        >
          History
        </button>
        <hr className="border-white"/>
        <div className="mt-4 p-3 bg-yellow-200 text-black rounded-xl">
          Credits Left: <span className="font-bold">{user?.credits}</span>
        </div>
        <div>
          {user?.plan === "FREE" && <div className="flex items-center"> <button className="bg-red-500 cursor-pointer text-white mt-4 p-3 font-bold rounded-xl">
              Buy Premium </button> 
            </div>}
        </div>
        <div className="flex items-center bg-green-400 rounded-xl gap-4 p-4 mt-3 shadow-md">
          {/* User Icon */}
          <span className="text-black">
            <User2 size={28} />
          </span>

          {/* User Name */}
          <div className="flex flex-col">
            <span className="font-bold text-black text-lg">
              {user?.name}
            </span>
            {/* Optional subtitle */}
            
          </div>
        </div>
      <div className="mt-2">
        <LogoutBtn />
      </div>
      </div>

      {/* Right Content */}
      <div className="col-span-3 bg-cyan-800 p-5">
        {activePage === "linkedin-headshot" &&  <LinkedInHeadShot />}
        {activePage === "history" && <History />}
      </div>
    </div>

  );
}
