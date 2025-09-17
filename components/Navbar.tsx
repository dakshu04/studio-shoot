import Link from "next/link";

export default function Navbar() {
    return (
        <div>
            <div>
                Logo
            </div>
            <div>
                Middle Section
            </div>
            <div>
                <Link href="/login">
                    <button className="bg-blue-400">
                        Register/SignIn
                    </button>
                </Link>
            </div>
        </div>
    )
}