import { Link } from "react-router-dom";
import { Terminal, ArrowLeft, CheckCircle2 } from "lucide-react";

function AuthLayout({ title, subtitle, children }) {
    return (
        <div className="grid min-h-screen bg-[#07080B] text-zinc-100 lg:grid-cols-12">
            {/* Left Editorial Brand Panel */}
            <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-white/[0.07] bg-[#0A0C10] bg-grid p-10 lg:col-span-5 lg:flex xl:p-14">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-24 top-1/4 h-80 w-80 rounded-full bg-blue-600/15 blur-[110px]"
                />

                <Link to="/" className="relative flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/15 text-blue-400">
                        <Terminal size={18} strokeWidth={2.2} />
                    </div>
                    <span className="font-display text-xl font-bold tracking-tight text-white">
                        DevConnect
                    </span>
                </Link>

                <div className="animate-fade-up relative space-y-6">
                    <p className="font-mono text-xs uppercase tracking-[0.18em] text-blue-400">
                        For builders, by builders
                    </p>
                    <h2 className="font-display text-3xl font-bold leading-tight text-white xl:text-4xl">
                        Find collaborators who write code like you do.
                    </h2>
                    <ul className="space-y-3 text-sm text-zinc-400">
                        {[
                            "Filter engineers by exact tech stack & availability",
                            "Apply to teams with role-specific collaboration requests",
                            "Real-time direct chat powered by Socket.io & MongoDB",
                        ].map((point) => (
                            <li key={point} className="flex items-start gap-2.5">
                                <CheckCircle2
                                    size={16}
                                    className="mt-0.5 shrink-0 text-emerald-400"
                                />
                                <span>{point}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <p className="relative font-mono text-[11px] text-zinc-600">
                    devconnect.api • MongoDB + Express + Socket.io
                </p>
            </aside>

            {/* Right Form Column */}
            <main className="flex flex-col lg:col-span-7">
                <div className="flex items-center justify-between px-6 py-5 sm:px-10">
                    <Link
                        to="/"
                        className="flex items-center gap-2 lg:invisible"
                    >
                        <Terminal size={18} className="text-blue-400" />
                        <span className="font-display text-base font-bold text-white">
                            DevConnect
                        </span>
                    </Link>

                    <Link
                        to="/"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition hover:text-white"
                    >
                        <ArrowLeft size={14} />
                        Back to Home
                    </Link>
                </div>

                <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-10">
                    <div className="animate-page-enter surface-card w-full max-w-md rounded-2xl p-7 shadow-[0_24px_64px_rgba(0,0,0,0.5)] sm:p-8">
                        <div className="mb-7">
                            <h1 className="font-display text-2xl font-bold tracking-tight text-white">
                                {title}
                            </h1>
                            <p className="mt-1.5 text-sm text-zinc-400">
                                {subtitle}
                            </p>
                        </div>

                        {children}
                    </div>
                </div>
            </main>
        </div>
    );
}

export default AuthLayout;
