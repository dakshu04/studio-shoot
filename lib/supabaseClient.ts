"use client"

import { createClient } from "@supabase/supabase-js"

const supabaseUrl: string | undefined = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseClient = createClient(
    supabaseUrl!,
    supabaseAnonKey!
)

// Google Sign in
export const signInWithGoogle = async () => {
    const { data, error } = await supabaseClient.auth.signInWithOAuth({
        provider: "google",
        options: {
            redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard`
        }
    })
    if(error) {
        console.log("Google sign in error: ", error)
    }
    return data;
} 
// Github Sign in
export const signInWithGithub = async () => {
    const { data, error } = await supabaseClient.auth.signInWithOAuth({
        provider: "github",
        options: {
            redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard`
        }
    })
    if(error) {
        console.log("Github sign in error: ", error)
    }
    return data;
} 