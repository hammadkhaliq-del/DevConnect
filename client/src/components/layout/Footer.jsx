import { Link } from "react-router-dom";
import { Terminal } from "lucide-react";

function Footer() {
    return (
        <footer className="border-t border-white/[0.07] bg-[#07080B] px-5 py-10 sm:px-8">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">
                <Link to="/" className="flex items-center gap-2 font-display font-bold text-white">
                    <Terminal className="text-blue-400" size={18} />
                    DevConnect
                </Link>

                <div className="flex items-center gap-6 text-xs font-medium text-zinc-400">
                    <Link to="/projects" className="transition hover:text-white">
                        Projects
                    </Link>
                    <Link to="/developers" className="transition hover:text-white">
                        Developers
                    </Link>
                    <Link to="/login" className="transition hover:text-white">
                        Log in
                    </Link>
                    <Link to="/register" className="transition hover:text-white">
                        Register
                    </Link>
                </div>

                <p className="font-mono text-[11px] text-zinc-600">
                    © 2026 DevConnect
                </p>
            </div>
        </footer>
    );
}

export default Footer;
