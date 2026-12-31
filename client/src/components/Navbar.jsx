import { Droplets, LogOut } from "lucide-react";
import axiosInstance from "../lib/axios.js";

export default function Navbar({ user, setUser }) {

    const handleLogout = async () => {
        try {
            await axiosInstance.post("/auth/logout");
            setUser(null);
        } catch {
            alert("Logout failed");
        }
    };

    return (
        <nav className="navbar">
            <div className="brand">
                <Droplets />
                <h2>Sweety</h2>
            </div>

            <div className="nav-user">
                <span>Welcome, {user.name}</span>

                <button onClick={handleLogout}>
                    <LogOut size={16} />
                    Logout
                </button>
            </div>
        </nav>
    );
}