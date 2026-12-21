import { Link } from "react-router-dom";
import { Terminal, Menu, X, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const { isAuthenticated } = useAuth();

    return (
        <nav className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#07080B]/80 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
                <Link to="/" className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/15 text-blue-400">
                        <Terminal size={16} strokeWidth={2.2} />
                    </div>
                    <span className="font-display text-lg font-bold tracking-tight text-white">
                        DevConnect
                    </span>
                </Link>

                <div className="hidden items-center gap-7 text-sm font-medium md:flex">
                    <Link
                        to="/projects"
                        className="text-zinc-400 transition hover:text-white"
                    >
                        Projects
                    </Link>
                    <Link
                        to="/developers"
                        className="text-zinc-400 transition hover:text-white"
                    >
                        Developers
                    </Link>
                    <a
                        href="#features"
                        className="text-zinc-400 transition hover:text-white"
                    >
                        Features
                    </a>
                </div>

                <div className="hidden items-center gap-3 md:flex">
                    {isAuthenticated ? (
                        <Link
                            to="/dashboard"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-white"
                        >
                            Dashboard
                            <ArrowRight size={13} />
                        </Link>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="px-3 py-2 text-sm font-medium text-zinc-300 transition hover:text-white"
                            >
                                Log in
                            </Link>
                            <Link
                                to="/register"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-white"
                            >
                                Get Started
                                <ArrowRight size={13} />
                            </Link>
                        </>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle menu"
                    className="rounded-lg border border-white/[0.1] p-1.5 text-zinc-200 md:hidden"
                >
                    {menuOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
            </div>

            {menuOpen && (
                <div className="flex flex-col gap-3 border-t border-white/[0.07] bg-[#0A0C10] px-6 py-5 md:hidden">
                    <Link
                        to="/projects"
                        onClick={() => setMenuOpen(false)}
                        className="text-sm font-medium text-zinc-300"
                    >
                        Projects
                    </Link>
                    <Link
                        to="/developers"
                        onClick={() => setMenuOpen(false)}
                        className="text-sm font-medium text-zinc-300"
                    >
                        Developers
                    </Link>
                    <div className="my-1 h-px bg-white/[0.06]" />
                    {isAuthenticated ? (
                        <Link
                            to="/dashboard"
                            onClick={() => setMenuOpen(false)}
                            className="rounded-xl bg-zinc-100 px-4 py-2.5 text-center text-sm font-semibold text-zinc-950"
                        >
                            Go to Dashboard
                        </Link>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                onClick={() => setMenuOpen(false)}
                                className="text-sm font-medium text-zinc-300"
                            >
                                Log in
                            </Link>
                            <Link
                                to="/register"
                                onClick={() => setMenuOpen(false)}
                                className="rounded-xl bg-zinc-100 px-4 py-2.5 text-center text-sm font-semibold text-zinc-950"
                            >
                                Get Started
                            </Link>
                        </>
                    )}
                </div>
            )}
        </nav>
    );
}

export default Navbar;
