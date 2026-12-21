function Input({
    label,
    error,
    icon: Icon,
    hint,
    className = "",
    containerClassName = "",
    type = "text",
    ...props
}) {
    const inputClasses = `w-full rounded-xl border bg-[#07080B] py-2.5 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 ${
        Icon ? "pl-10 pr-4" : "px-3.5"
    } ${
        error
            ? "border-rose-500/60 focus:border-rose-400 focus:ring-2 focus:ring-rose-500/20"
            : "border-white/[0.09] focus:border-blue-500/70 focus:ring-2 focus:ring-blue-500/15"
    } ${className}`;

    return (
        <div className={containerClassName}>
            {label && (
                <label className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-300">
                    {label}
                </label>
            )}
            <div className="relative">
                {Icon && (
                    <Icon
                        size={16}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                    />
                )}
                {type === "textarea" ? (
                    <textarea
                        className={`${inputClasses} min-h-[96px] resize-y px-3.5 leading-relaxed`}
                        {...props}
                    />
                ) : (
                    <input type={type} className={inputClasses} {...props} />
                )}
            </div>
            {error && <p className="mt-1.5 text-xs text-rose-400">{error}</p>}
            {!error && hint && (
                <p className="mt-1.5 text-[11px] text-zinc-500">{hint}</p>
            )}
        </div>
    );
}

export default Input;
