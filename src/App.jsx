import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { Navbar } from "./components/layout/Navbar";
import { Footer } from "./components/layout/Footer";
import { Toaster } from "./components/ui/toaster";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Dashboard } from "./components/layout/Dashboard";

// Public Pages
import { Home } from "./pages/voter/Home";
import { Candidates } from "./pages/voter/Candidates";
import { Results } from "./pages/voter/Results";
import { Contact } from "./pages/voter/Contact";
import { Login } from "./pages/voter/Login";
import { Registration } from "./pages/voter/Registration";

// Admin Pages
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { AdminCandidates } from "./pages/admin/AdminCandidates";
import { AdminVoters } from "./pages/admin/AdminVoters";
import { AdminResults } from "./pages/admin/AdminResults";
import { AdminLogs } from "./pages/admin/AdminLogs";
import { AdminSettings } from "./pages/admin/AdminSettings";

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/candidates" element={<Candidates />} />
              <Route path="/results" element={<Results />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Registration />} />

              {/* Admin Protected Routes */}
              <Route
                path="/admin/*"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <Dashboard />
                  </ProtectedRoute>
                }
              >
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="candidates" element={<AdminCandidates />} />
                <Route path="voters" element={<AdminVoters />} />
                <Route path="results" element={<AdminResults />} />
                <Route path="logs" element={<AdminLogs />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>

              {/* Catch all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
          <Toaster />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
