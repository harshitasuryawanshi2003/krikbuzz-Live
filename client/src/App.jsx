import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Auth from "./pages/Auth";
import Home from "./pages/Home";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import { MatchProvider } from "./context/MatchContext";

function App() {
    const { isAuthenticated } = useAuth();

    return (
        <BrowserRouter>
            <Routes>

                <Route
                    path="/auth"
                    element={
                        isAuthenticated
                            ? <Navigate to="/" replace />
                            : <Auth />
                    }
                />

                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <MatchProvider>
                                <Home />
                            </MatchProvider>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;