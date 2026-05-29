import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

const slides = [
  "/images/ibrahim-boran-m8YjB0noWiY-unsplash.jpg",
  "/images/seth-reese-lA2qXhn4L2A-unsplash.jpg",
  "/images/evangeline-shaw-nwLTVwb7DbU-unsplash.jpg",
];

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Check: 6+ chars, uppercase, lowercase, special char
function isStrongPassword(pw: string): boolean {
  return /^(?=.*[A-Z])(?=.*[a-z])(?=.*[!@#$%^&*]).{6,}$/.test(pw);
}

export default function SignUp() {
  const router = useRouter();
  const [current, setCurrent] = useState(0);
  const [slideExpanded, setSlideExpanded] = useState(false);

  // Form fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"hirer" | "vendor">("hirer");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  // Check password before register
  function validate(): string | null {
    if (!firstName.trim()) return "First name is required.";
    if (!lastName.trim()) return "Last name is required.";
    if (!isValidEmail(email)) return "Please enter a valid email address.";
    if (!isStrongPassword(password))
      return "Password must be at least 6 characters with an uppercase letter, lowercase letter, and special character (!@#$%^&*).";
    if (password !== confirmPassword) return "Passwords do not match.";
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      // Call register API
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email,
          password,
          role,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.message || "Registration failed. Please try again.");
        return;
      }

      // Registration worked — send user to sign in
      setSuccess("Account created! Redirecting to sign in...");
      setTimeout(() => router.push("/sign-in"), 1500);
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
              <span className="text-[3.375rem] text-blue-600">Create</span>
              <br />
              <span className="text-[2.25rem] text-blue-600">Account</span>
            </h1>
            <p className="text-sm text-gray-400 mt-2">
              Join Venue Vendors and start finding your perfect venue.
            </p>
          </div>

          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            {/* Name fields */}
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="block text-xs text-gray-500 mb-1">
                  First Name
                </label>
                <input
                  type="text"
                  placeholder="Jane"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs text-gray-500 mb-1">
                  Last Name
                </label>
                <input
                  type="text"
                  placeholder="Smith"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Role selection */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                I want to
              </label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setRole("hirer")}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                    role === "hirer"
                      ? "bg-blue-600 text-white border-blue-600"
                      : "border-gray-200 text-gray-600 hover:border-blue-400"
                  }`}
                >
                  Hire a Venue
                </button>
                <button
                  type="button"
                  onClick={() => setRole("vendor")}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                    role === "vendor"
                      ? "bg-blue-600 text-white border-blue-600"
                      : "border-gray-200 text-gray-600 hover:border-blue-400"
                  }`}
                >
                  List a Venue
                </button>
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-blue-500"
              />
              <p className="text-[11px] text-gray-400 mt-1">
                Min 6 characters, include uppercase, lowercase, and a special character (!@#$%^&*)
              </p>
            </div>

            {/* Confirm password */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-blue-500"
              />
            </div>

            {error && <p className="text-xs text-red-500">{error}</p>}
            {success && <p className="text-xs text-blue-600">{success}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white text-sm font-semibold py-2 rounded-lg disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Creating account..." : "Create Account"}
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
            Already have an account?{" "}
            <Link
              href="/sign-in"
              className="text-gray-800 font-semibold hover:text-blue-600"
            >
              Sign in here.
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
