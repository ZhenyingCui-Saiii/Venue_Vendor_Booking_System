import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { storageKeys } from "@/lib/storage";

const slides = [
  "/images/ibrahim-boran-m8YjB0noWiY-unsplash.jpg",
  "/images/seth-reese-lA2qXhn4L2A-unsplash.jpg",
  "/images/evangeline-shaw-nwLTVwb7DbU-unsplash.jpg",
];

// Check password strength
function isStrongPassword(pw: string): boolean {
  return /^(?=.*[A-Z])(?=.*[a-z])(?=.*[!@#$%^&*]).{6,}$/.test(pw);
}

// Map user fields — backend may return snake_case or camelCase
function normalizeUser(raw: Record<string, unknown>) {
  return {
    id: Number(raw.id ?? raw.user_id ?? 0),
    firstName: String(raw.firstName ?? raw.first_name ?? ""),
    lastName: String(raw.lastName ?? raw.last_name ?? ""),
    email: String(raw.email ?? ""),
    phone: raw.phone != null ? String(raw.phone) : undefined,
    role: String(raw.role ?? "hirer"),
    avatarUrl:
      raw.avatarUrl != null
        ? String(raw.avatarUrl)
        : raw.avatar_url != null
        ? String(raw.avatar_url)
        : undefined,
    bio: raw.bio != null ? String(raw.bio) : undefined,
    createdAt: String(raw.createdAt ?? raw.created_at ?? new Date().toISOString()),
    updatedAt: String(raw.updatedAt ?? raw.updated_at ?? new Date().toISOString()),
    isActive: Boolean(raw.isActive ?? raw.is_active ?? true),
  };
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function generateCaptcha() {
  const a = Math.floor(Math.random() * 9) + 1;
  const b = Math.floor(Math.random() * 9) + 1;
  return { question: `${a} + ${b} = ?`, answer: a + b };
}

export default function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [captcha, setCaptcha] = useState<{ question: string; answer: number }>(
    () =>
      typeof window === "undefined"
        ? { question: "", answer: 0 }
        : generateCaptcha(),
  );
  const [current, setCurrent] = useState(0);
  const [slideExpanded, setSlideExpanded] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const refreshCaptcha = () => {
    setCaptcha(generateCaptcha());
    setCaptchaInput("");
  };

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!isStrongPassword(password)) {
      setError(
        "Password must be at least 6 characters with an uppercase letter, lowercase letter, and special character (!@#$%^&*).",
      );
      return;
    }
    if (parseInt(captchaInput) !== captcha.answer) {
      setError("Incorrect CAPTCHA answer. Please try again.");
      refreshCaptcha();
      return;
    }

    setLoading(true);

    try {
      // Sign in
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.message || "Login failed. Please check your credentials.");
        return;
      }

      const data = await res.json();

      // Save user
      if (data.token) {
        localStorage.setItem("vv_token", data.token);
      }
      if (data.user) {
        // Normalize fields before saving
        const user = normalizeUser(data.user as Record<string, unknown>);
        localStorage.setItem(storageKeys.currentUser, JSON.stringify(user));

        // Redirect by role
        if (user.role === "hirer") {
          router.push("/hirer-dashboard");
        } else if (user.role === "vendor") {
          router.push("/vendor-dashboard");
        } else {
          router.push("/");
        }
      } else {
        router.push("/");
      }
    } catch {
      setError("Could not connect to server. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white">
      <div
        className={`flex flex-col py-8 transition-all duration-500 ${slideExpanded ? "w-1/3" : "w-2/5"}`}
      >
        <div className="px-8 mb-20">
          <Link href="/" className="flex items-center group">
            <span className="flex items-center gap-1 border border-gray-300 rounded-full px-3 py-1 text-sm font-bold text-gray-800 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-colors">
              <img
                src="/images/icon-home.svg"
                alt="home"
                className="w-4 h-4 flex-shrink-0 group-hover:brightness-0 group-hover:invert"
                style={{ display: "block", marginTop: "-2px" }}
              />
              Venue Vendors
            </span>
          </Link>
        </div>

        <div
          className="flex flex-col"
          style={{
            width: "min(360px, calc(100% - 80px))",
            minWidth: "260px",
            marginLeft: slideExpanded ? "min(80px, 12%)" : "min(140px, 22%)",
            transition: "margin-left 0.5s ease",
          }}
        >
          <div className="mb-8">
            <h1 className="font-bold mb-1 leading-tight">
              <span className="text-[3.375rem] text-blue-600">Welcome</span>
              <br />
              <span className="text-[2.25rem] text-blue-600">back!</span>
            </h1>
            <p className="text-sm text-gray-400 mt-2">
              Enter your details to access your account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••"
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Verification:{" "}
                <span className="font-semibold text-gray-700">
                  {captcha.question}
                </span>
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value)}
                  placeholder="Your answer"
                  className="flex-1 border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={refreshCaptcha}
                  className="text-xs text-blue-500 hover:text-blue-700 px-1"
                >
                  Refresh
                </button>
              </div>
            </div>

            {error && <p className="text-xs text-red-500">{error}</p>}
            {success && <p className="text-xs text-blue-600">{success}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white text-sm font-semibold py-2 rounded-lg disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>

            <div className="flex items-center gap-2 my-1">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs text-gray-400">or</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            <button
              type="button"
              className="w-full flex items-center justify-center gap-2 border border-gray-200 rounded-lg py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <img
                src="/images/icon-google.svg"
                alt="Google"
                className="w-4 h-4"
                style={{ marginTop: "-1px" }}
              />
              Continue with Google
            </button>
          </form>

          <p className="text-xs text-gray-400 mt-6">
            Don&apos;t have an account?{" "}
            <Link
              href="/sign-up"
              className="text-gray-800 font-semibold hover:text-blue-600"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>

      <div
        className={`relative overflow-hidden transition-all duration-500 ${slideExpanded ? "w-2/3" : "w-3/5"}`}
        onMouseEnter={() => setSlideExpanded(true)}
        onMouseLeave={() => setSlideExpanded(false)}
      >
        {slides.map((src, i) => (
          <img
            key={src}
            src={src}
            alt=""
            className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000"
            style={{ opacity: i === current ? 1 : 0 }}
          />
        ))}
        <div className="absolute inset-0 bg-black/40" />

        <div className="absolute bottom-10 left-10 right-10">
          <h2
            className="font-extrabold text-white leading-tight mb-2"
            style={{ fontSize: "3.5rem" }}
          >
            Find & Hire
            <br />
            <span className="text-blue-300">the Perfect Venue</span>
          </h2>
          <p className="text-white/60 mt-3" style={{ fontSize: "1rem" }}>
            Browse, compare, and apply to venues across Melbourne.
          </p>
        </div>
      </div>
    </div>
  );
}
