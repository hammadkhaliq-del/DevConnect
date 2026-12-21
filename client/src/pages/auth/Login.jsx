import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import AuthLayout from "../../layouts/AuthLayout";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const { showToast } = useToast();

    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });
    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (errors[name] || errors.form) {
            setErrors((prev) => ({ ...prev, [name]: "", form: "" }));
        }
    };

    const validate = () => {
        const nextErrors = {};
        if (!formData.email.trim()) {
            nextErrors.email = "Email address is required.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            nextErrors.email = "Please enter a valid email address.";
        }
        if (!formData.password) {
            nextErrors.password = "Password is required.";
        } else if (formData.password.length < 6) {
            nextErrors.password = "Password must be at least 6 characters.";
        }
        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        setSubmitting(true);
        try {
            await login(formData.email.trim(), formData.password);
            showToast("Welcome back!", { type: "success" });
            navigate("/dashboard");
        } catch (err) {
            setErrors({ form: err.message || "Unable to log in." });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout
            title="Welcome back"
            subtitle="Sign in with your DevConnect account to continue."
        >
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {errors.form && (
                    <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-rose-300">
                        {errors.form}
                    </div>
                )}

                <div>
                    <label className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-300">
                        Email address
                    </label>
                    <div className="relative">
                        <Mail
                            size={16}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                        />
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            className={`w-full rounded-xl border bg-[#07080B] py-2.5 pl-10 pr-4 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 ${
                                errors.email
                                    ? "border-rose-500/60 focus:border-rose-400"
                                    : "border-white/[0.09] focus:border-blue-500/70 focus:ring-2 focus:ring-blue-500/15"
                            }`}
                        />
                    </div>
                    {errors.email && (
                        <p className="mt-1.5 text-xs text-rose-400">
                            {errors.email}
                        </p>
                    )}
                </div>

                <div>
                    <label className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-300">
                        Password
                    </label>
                    <div className="relative">
                        <Lock
                            size={16}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                        />
                        <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="••••••••"
                            className={`w-full rounded-xl border bg-[#07080B] py-2.5 pl-10 pr-10 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 ${
                                errors.password
                                    ? "border-rose-500/60 focus:border-rose-400"
                                    : "border-white/[0.09] focus:border-blue-500/70 focus:ring-2 focus:ring-blue-500/15"
                            }`}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label="Toggle password visibility"
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 transition hover:text-zinc-300"
                        >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>
                    {errors.password && (
                        <p className="mt-1.5 text-xs text-rose-400">
                            {errors.password}
                        </p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {submitting ? "Signing in..." : "Sign in"}
                    {!submitting && <ArrowRight size={15} />}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-zinc-400">
                New to DevConnect?{" "}
                <Link
                    to="/register"
                    className="font-medium text-blue-400 hover:text-blue-300"
                >
                    Create an account
                </Link>
            </p>
        </AuthLayout>
    );
}

export default Login;
