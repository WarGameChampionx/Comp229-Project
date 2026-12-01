
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";

import Navbar from "./components/Navbar";
import { AuthProvider } from "./context/AuthProvider";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

const Home = lazy(() => import("./pages/Home"));
const Games = lazy(() => import("./pages/Games"));
const GameDetails = lazy(() => import("./pages/GameDetails"));
const Leaderboard = lazy(() => import("./pages/Leaderboard"));
const ManageUsers = lazy(() => import("./pages/ManageUsers"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const ManageChallenges = lazy(() => import("./pages/ManageChallenges"));
const SubmitScore = lazy(() => import("./pages/SubmitScore"));
const Profile = lazy(() => import("./pages/Profile"));
const Users = lazy(() => import("./pages/Users"));

// Temporary placeholder until the assigned developer
// implements the corresponding feature.
function ComingSoon({ title }) {
  return (
    <section className="page-content">
      <h1>{title}</h1>
      <p>This feature is under development.</p>
    </section>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />

        <main className="main-content">
          <Suspense 
            fallback={
              <div className="page-content">
                <p>Loading page... </p>
              </div>
            }
            >
              <Routes>
                <Route path="/" element={<Home />} />

                  {/* SCRUM-14: Authentication pages */}
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />}/>

                  {/* SCRUM-17: Game pages */}
                  <Route path="/games" element={<Games />} />
                  <Route path="/games/:id" element={<GameDetails />} />

                  {/* SCRUM-22: Leaderboard */}
                  <Route path="/leaderboard" element={<Leaderboard />}/>
                  {/* Public Players Directory */}
                  <Route path="/users" element={<Users />}/>

                  {/* Authenticated user pages */}
                  <Route element={<ProtectedRoute />}>
                    <Route path="/scores/submit" element={<SubmitScore />}/>
                    <Route path="/profile" element={<Profile />}/>
                  </Route>

                  <Route element={<AdminRoute />}>
                    <Route path="/admin" element={<AdminDashboard />} />
                    <Route path="/admin/users" element={<ManageUsers />} />
                    <Route path="/admin/games/:gameId/challenges" element={<ManageChallenges />}/>
                  </Route> 

                  <Route path="*" element={<ComingSoon title="404 - Page Not Found" />}/>
                </Routes>
            </Suspense>
        </main>

        <footer className="site-footer">
          <p>CTRL-ALT-Elite | COMP229 Web Application Development</p>
        </footer>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
