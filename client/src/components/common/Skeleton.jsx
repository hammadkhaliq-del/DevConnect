export function Skeleton({ className = "" }) {
    return <div className={`skeleton rounded-md ${className}`} />;
}

export function ProjectCardSkeleton() {
    return (
        <div className="surface-card flex h-full flex-col rounded-2xl p-5">
            <div className="mb-4 flex items-center justify-between">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-5 w-5 rounded-md" />
            </div>
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="mt-3 h-3.5 w-full" />
            <Skeleton className="mt-2 h-3.5 w-5/6" />

            <div className="mt-5 flex gap-1.5">
                <Skeleton className="h-5 w-14 rounded-md" />
                <Skeleton className="h-5 w-16 rounded-md" />
                <Skeleton className="h-5 w-12 rounded-md" />
            </div>

            <div className="mt-6">
                <div className="mb-1.5 flex justify-between">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-3 w-8" />
                </div>
                <Skeleton className="h-1.5 w-full rounded-full" />
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
                <div className="flex items-center gap-2">
                    <Skeleton className="h-6 w-6 rounded-md" />
                    <Skeleton className="h-3.5 w-20" />
                </div>
                <Skeleton className="h-7 w-20 rounded-lg" />
            </div>
        </div>
    );
}

export function DeveloperCardSkeleton() {
    return (
        <div className="surface-card flex h-full flex-col rounded-2xl p-5">
            <div className="flex items-start gap-3.5">
                <Skeleton className="h-12 w-12 shrink-0 rounded-xl" />
                <div className="flex-1 space-y-2">
                    <Skeleton className="h-4.5 w-2/3" />
                    <Skeleton className="h-3.5 w-1/2" />
                    <Skeleton className="h-3 w-1/3" />
                </div>
            </div>
            <Skeleton className="mt-4 h-5 w-36 rounded-full" />
            <Skeleton className="mt-3.5 h-3.5 w-full" />
            <Skeleton className="mt-2 h-3.5 w-4/5" />
            <div className="mt-4 flex gap-1.5">
                <Skeleton className="h-5 w-14" />
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-5 w-12" />
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
                <div className="flex gap-2">
                    <Skeleton className="h-7 w-7 rounded-lg" />
                    <Skeleton className="h-7 w-7 rounded-lg" />
                </div>
                <div className="flex gap-2">
                    <Skeleton className="h-7 w-20 rounded-lg" />
                    <Skeleton className="h-7 w-20 rounded-lg" />
                </div>
            </div>
        </div>
    );
}

export function DashboardSkeleton() {
    return (
        <div className="space-y-6">
            <div className="surface-card flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
                <div className="space-y-2.5">
                    <Skeleton className="h-7 w-64" />
                    <Skeleton className="h-4 w-96 max-w-full" />
                </div>
                <Skeleton className="h-10 w-36 rounded-xl" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="surface-card rounded-2xl p-5">
                        <div className="flex items-center justify-between">
                            <div className="space-y-2.5">
                                <Skeleton className="h-3.5 w-24" />
                                <Skeleton className="h-8 w-12" />
                            </div>
                            <Skeleton className="h-11 w-11 rounded-xl" />
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-7">
                    <Skeleton className="h-6 w-32" />
                    {[0, 1, 2].map((i) => (
                        <div key={i} className="surface-card rounded-2xl p-5">
                            <div className="flex justify-between">
                                <Skeleton className="h-5 w-20 rounded-full" />
                                <Skeleton className="h-4 w-24" />
                            </div>
                            <Skeleton className="mt-3 h-5 w-2/3" />
                            <Skeleton className="mt-2 h-3.5 w-full" />
                            <Skeleton className="mt-4 h-1.5 w-full rounded-full" />
                        </div>
                    ))}
                </div>
                <div className="space-y-3 lg:col-span-5">
                    <Skeleton className="h-6 w-48" />
                    {[0, 1].map((i) => (
                        <div key={i} className="surface-card rounded-2xl p-4">
                            <div className="flex gap-3">
                                <Skeleton className="h-10 w-10 rounded-xl" />
                                <div className="flex-1 space-y-2">
                                    <Skeleton className="h-4 w-1/2" />
                                    <Skeleton className="h-3.5 w-3/4" />
                                </div>
                            </div>
                            <Skeleton className="mt-3 h-14 w-full rounded-lg" />
                            <div className="mt-3.5 flex gap-2">
                                <Skeleton className="h-8 flex-1 rounded-lg" />
                                <Skeleton className="h-8 flex-1 rounded-lg" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export function ProjectDetailsSkeleton() {
    return (
        <div className="space-y-6">
            <Skeleton className="h-4 w-32" />
            <div className="surface-card rounded-2xl p-6 sm:p-8">
                <div className="flex flex-col justify-between gap-6 lg:flex-row">
                    <div className="flex-1 space-y-4">
                        <div className="flex gap-3">
                            <Skeleton className="h-6 w-20 rounded-full" />
                            <Skeleton className="h-5 w-28" />
                            <Skeleton className="h-5 w-24" />
                        </div>
                        <Skeleton className="h-9 w-2/3" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-4/5" />
                        <div className="flex gap-2">
                            <Skeleton className="h-6 w-16" />
                            <Skeleton className="h-6 w-20" />
                            <Skeleton className="h-6 w-14" />
                        </div>
                    </div>
                    <div className="flex w-44 shrink-0 flex-col gap-2.5">
                        <Skeleton className="h-10 w-full rounded-xl" />
                        <Skeleton className="h-10 w-full rounded-xl" />
                    </div>
                </div>
            </div>
            <div className="grid gap-6 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-8">
                    <div className="surface-card space-y-3 rounded-2xl p-6">
                        <Skeleton className="h-6 w-40" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                    </div>
                    <div className="surface-card rounded-2xl p-6">
                        <Skeleton className="mb-4 h-6 w-32" />
                        <div className="grid gap-3 sm:grid-cols-2">
                            {[0, 1, 2, 3].map((i) => (
                                <div key={i} className="flex items-center gap-3 rounded-xl border border-white/[0.06] p-3.5">
                                    <Skeleton className="h-10 w-10 rounded-xl" />
                                    <div className="flex-1 space-y-2">
                                        <Skeleton className="h-4 w-28" />
                                        <Skeleton className="h-3 w-20" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="lg:col-span-4">
                    <div className="surface-card space-y-4 rounded-2xl p-6">
                        <Skeleton className="h-4 w-28" />
                        <div className="flex items-center gap-3">
                            <Skeleton className="h-12 w-12 rounded-xl" />
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-4 w-32" />
                                <Skeleton className="h-3 w-24" />
                            </div>
                        </div>
                        <Skeleton className="h-14 w-full" />
                        <Skeleton className="h-9 w-full rounded-lg" />
                    </div>
                </div>
            </div>
        </div>
    );
}

export function ProfileSkeleton() {
    return (
        <div className="space-y-6">
            <div className="surface-card overflow-hidden rounded-2xl">
                <Skeleton className="h-36 w-full rounded-none" />
                <div className="relative z-10 px-6 pb-6 sm:px-8">
                    <div className="flex items-end justify-between">
                        <div className="flex items-end gap-4">
                            <Skeleton className="-mt-12 h-24 w-24 rounded-2xl border-4 border-[#0E1016] sm:-mt-14" />
                            <div className="space-y-2 pb-1 sm:pt-3">
                                <Skeleton className="h-7 w-48" />
                                <Skeleton className="h-4 w-36" />
                            </div>
                        </div>
                        <Skeleton className="mb-1 h-9 w-28 rounded-lg" />
                    </div>
                    <div className="mt-6 grid gap-6 border-t border-white/[0.06] pt-6 lg:grid-cols-12">
                        <div className="space-y-2 lg:col-span-8">
                            <Skeleton className="h-3.5 w-16" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-3/4" />
                        </div>
                        <div className="space-y-2 lg:col-span-4">
                            <Skeleton className="h-3.5 w-16" />
                            <div className="flex gap-2">
                                <Skeleton className="h-8 w-20 rounded-lg" />
                                <Skeleton className="h-8 w-20 rounded-lg" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {[0, 1, 2].map((i) => (
                    <ProjectCardSkeleton key={i} />
                ))}
            </div>
        </div>
    );
}

export function MessagesSkeleton() {
    return (
        <div className="surface-card flex h-[calc(100vh-8rem)] min-h-[540px] overflow-hidden rounded-2xl">
            <div className="w-full border-white/[0.08] p-4 md:w-80 md:border-r lg:w-96">
                <Skeleton className="h-6 w-28" />
                <Skeleton className="mt-3 h-10 w-full rounded-xl" />
                <div className="mt-4 space-y-2">
                    {[0, 1, 2, 3, 4].map((i) => (
                        <div key={i} className="flex items-center gap-3 rounded-xl p-2.5">
                            <Skeleton className="h-11 w-11 shrink-0 rounded-xl" />
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-3.5 w-2/3" />
                                <Skeleton className="h-3 w-full" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="hidden flex-1 flex-col p-6 md:flex">
                <div className="flex items-center gap-3 border-b border-white/[0.08] pb-4">
                    <Skeleton className="h-10 w-10 rounded-xl" />
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-36" />
                        <Skeleton className="h-3 w-24" />
                    </div>
                </div>
                <div className="flex-1 space-y-4 py-6">
                    <Skeleton className="h-14 w-64 rounded-2xl" />
                    <div className="flex justify-end">
                        <Skeleton className="h-14 w-72 rounded-2xl" />
                    </div>
                    <Skeleton className="h-12 w-56 rounded-2xl" />
                </div>
                <Skeleton className="h-11 w-full rounded-xl" />
            </div>
        </div>
    );
}
