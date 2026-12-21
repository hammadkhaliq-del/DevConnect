import { Link } from "react-router-dom";
import { ArrowLeft, Compass, Terminal } from "lucide-react";

function NotFound() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#07080B] bg-dots px-6 text-center text-zinc-100">
            <div className="animate-fade-up surface-card w-full max-w-md rounded-2xl p-8 sm:p-10">
                <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/15 text-blue-400">
                    <Terminal size={22} />
                </div>

                <p className="font-mono text-xs uppercase tracking-[0.2em] text-blue-400">
                    Error 404
                </p>
                <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
                    Page not found
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                    The route you tried to visit doesn&apos;t exist or may have
                    been moved.
                </p>

                <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                    <Link
                        to="/"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
                    >
                        <ArrowLeft size={15} />
                        Back Home
                    </Link>
                    <Link
                        to="/projects"
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-[#07080B] px-5 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-white/[0.22] hover:text-white"
                    >
                        <Compass size={15} />
                        Explore Projects
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default NotFound;
