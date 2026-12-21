import { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import {
    DashboardSkeleton,
    DeveloperCardSkeleton,
    MessagesSkeleton,
    ProfileSkeleton,
    ProjectCardSkeleton,
    ProjectDetailsSkeleton,
} from "../components/common/Skeleton";

const Home = lazy(() => import("../pages/Home"));
const Login = lazy(() => import("../pages/auth/Login"));
const Register = lazy(() => import("../pages/auth/Register"));
const Dashboard = lazy(() => import("../pages/dashboard/Dashboard"));
const Developers = lazy(() => import("../pages/developers/Developers"));
const Projects = lazy(() => import("../pages/projects/Projects"));
const ProjectDetails = lazy(() => import("../pages/projects/ProjectDetails"));
const Messages = lazy(() => import("../pages/messages/Messages"));
const Profile = lazy(() => import("../pages/profile/Profile"));
const NotFound = lazy(() => import("../pages/NotFound"));

const ROUTE_TITLES = [
    { path: "/", title: "DevConnect — Where Engineers Ship Together", exact: true },
    { path: "/login", title: "Sign in — DevConnect" },
    { path: "/register", title: "Create Account — DevConnect" },
    { path: "/dashboard", title: "Dashboard — DevConnect" },
    { path: "/projects/", title: "Project Details — DevConnect" },
    { path: "/projects", title: "Projects — DevConnect" },
    { path: "/developers", title: "Developers — DevConnect" },
    { path: "/messages", title: "Messages — DevConnect" },
    { path: "/profile", title: "Profile — DevConnect" },
];

function DocumentTitle() {
    const { pathname } = useLocation();
    useEffect(() => {
        const match = ROUTE_TITLES.find((r) =>
            r.exact ? pathname === r.path : pathname.startsWith(r.path)
        );
        document.title = match ? match.title : "Page Not Found — DevConnect";
    }, [pathname]);
    return null;
}

function PageLoader() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-[#07080B] text-zinc-500">
            <div className="flex flex-col items-center gap-3">
                <div className="h-7 w-7 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
                <span className="font-mono text-[11px] uppercase tracking-widest">
                    Loading workspace
                </span>
            </div>
        </div>
    );
}

function GridSkeleton({ variant }) {
    return (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) =>
                variant === "developer" ? (
                    <DeveloperCardSkeleton key={i} />
                ) : (
                    <ProjectCardSkeleton key={i} />
                )
            )}
        </div>
    );
}

function ProtectedRoute() {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return <PageLoader />;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}

function AppRoutes() {
    return (
        <BrowserRouter>
            <DocumentTitle />
            <Suspense fallback={<PageLoader />}>
                <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Authenticated Workspace Routes */}
                    <Route element={<ProtectedRoute />}>
                        <Route element={<DashboardLayout />}>
                            <Route
                                path="/dashboard"
                                element={
                                    <Suspense fallback={<DashboardSkeleton />}>
                                        <Dashboard />
                                    </Suspense>
                                }
                            />
                            <Route
                                path="/projects"
                                element={
                                    <Suspense
                                        fallback={
                                            <GridSkeleton variant="project" />
                                        }
                                    >
                                        <Projects />
                                    </Suspense>
                                }
                            />
                            <Route
                                path="/projects/:projectId"
                                element={
                                    <Suspense
                                        fallback={<ProjectDetailsSkeleton />}
                                    >
                                        <ProjectDetails />
                                    </Suspense>
                                }
                            />
                            <Route
                                path="/developers"
                                element={
                                    <Suspense
                                        fallback={
                                            <GridSkeleton variant="developer" />
                                        }
                                    >
                                        <Developers />
                                    </Suspense>
                                }
                            />
                            <Route
                                path="/messages"
                                element={
                                    <Suspense fallback={<MessagesSkeleton />}>
                                        <Messages />
                                    </Suspense>
                                }
                            />
                            <Route
                                path="/profile/me"
                                element={
                                    <Suspense fallback={<ProfileSkeleton />}>
                                        <Profile />
                                    </Suspense>
                                }
                            />
                            <Route
                                path="/profile/:userId"
                                element={
                                    <Suspense fallback={<ProfileSkeleton />}>
                                        <Profile />
                                    </Suspense>
                                }
                            />
                        </Route>
                    </Route>

                    {/* Fallback */}
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </Suspense>
        </BrowserRouter>
    );
}

export default AppRoutes;
