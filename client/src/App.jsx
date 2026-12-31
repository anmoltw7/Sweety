import { useEffect, useState } from "react";
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import axiosInstance from "./lib/axios.js";

export default function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const res = await axiosInstance.get("/auth/me");
                setUser(res.data.user);
            } catch {
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        checkAuth();
    }, []);

    if (loading) {
        return <p>Loading...</p>;
    }

    return (
        <BrowserRouter>
            <Routes>
                <Route
                    path="/"
                    element={<Navigate to="/dashboard" replace />}
                />

                <Route
                    path="/login"
                    element={
                        user
                            ? <Navigate to="/dashboard" replace />
                            : <Login setUser={setUser} />
                    }
                />

                <Route
                    path="/signup"
                    element={
                        user
                            ? <Navigate to="/dashboard" replace />
                            : <Signup />
                    }
                />

                <Route
                    path="/dashboard"
                    element={
                        user
                            ? <Dashboard user={user} setUser={setUser} />
                            : <Navigate to="/login" replace />
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}