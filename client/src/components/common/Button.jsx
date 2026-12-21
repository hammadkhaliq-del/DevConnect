function Button({
    children,
    variant = "primary",
    size = "md",
    type = "button",
    className = "",
    disabled = false,
    ...props
}) {
    const base =
        "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-150 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-blue-500/40 disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100";

    const variants = {
        primary:
            "bg-blue-600 text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.18),0_1px_2px_0_rgba(0,0,0,0.4)] hover:bg-blue-500",
        white:
            "bg-zinc-100 text-zinc-950 shadow-[0_1px_2px_0_rgba(0,0,0,0.4)] hover:bg-white",
        secondary:
            "border border-white/[0.1] bg-[#161923] text-zinc-200 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] hover:border-white/[0.18] hover:bg-[#1C202C] hover:text-white",
        outline:
            "border border-white/[0.12] bg-transparent text-zinc-200 hover:border-white/[0.24] hover:bg-white/[0.04] hover:text-white",
        ghost: "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100",
        success:
            "border border-emerald-500/25 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20",
        danger: "border border-rose-500/25 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20",
    };

    const sizes = {
        sm: "px-3 py-1.5 text-xs",
        md: "px-4 py-2 text-sm",
        lg: "px-5 py-2.5 text-sm font-semibold",
    };

    return (
        <button
            type={type}
            disabled={disabled}
            className={`${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}

export default Button;
