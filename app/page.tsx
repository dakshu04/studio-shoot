"use client"
import { signIn } from "next-auth/react";
import Image from "next/image";
export default function Home() {
  function handleSignIn() {
    signIn("undefined", { callbackUrl: "/dashboard" })
  }
  return (
    <div className="flex justify-between">
      <div>Home</div>
      <div>Home</div>
      <div>
        <button
        onClick={handleSignIn}>Sign In</button>
      </div>
    </div>
  );
}
