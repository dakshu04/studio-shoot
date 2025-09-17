"use client";

import { signInWithGithub, signInWithGoogle, supabaseClient } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();


  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <h1>Login With Google or Github</h1>
        <div className="">
            <button className=" bg-red-700 mr-4"
                onClick={signInWithGoogle}>Google
            </button>
            <button className=" bg-green-700"
                onClick={signInWithGithub}>Github
            </button>
        </div>
    </div>
  );
}
