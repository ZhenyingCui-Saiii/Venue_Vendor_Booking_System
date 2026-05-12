import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useRef, useState, useCallback } from "react";
import { storageKeys } from "@/lib/storage";

// Variable used for style of navigation link
const navLink =
  "text-sm font-bold text-gray-700 px-3 py-1.5 rounded transition-all hover:bg-blue-700 hover:text-white";

// Interface for current user
interface CurrentUser {
  name: string;
  role: "hirer" | "vendor";
  phone?: string;
  avatar?: string;
}

// Navigation bar component
export default function Navbar() {
  // State for router
  const router = useRouter();
  // State for current user
  const [user, setUser] = useState<CurrentUser | null>(null);
  // State to check if bar is opened
  const [open, setOpen] = useState(false);
  // State for popup menu when hovering over avatar
  const menuRef = useRef<HTMLDivElement>(null);
  // State to close popup menu over avatar
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Reads current user from local storage
  // TODO: Can be updated to use custom hook and/or readStorage helper function
  const readUser = () => {
    const raw = localStorage.getItem(storageKeys.currentUser);
    if (raw) {
      try {
        setUser(JSON.parse(raw));
      } catch {
        /* ignore bad data */
      }
    } else {
      setUser(null);
    }
  };

  // Loads user info on mount and re-reads after every route change
  useEffect(() => {
    readUser();
    router.events.on("routeChangeComplete", readUser);
    return () => router.events.off("routeChangeComplete", readUser);
  }, []);

  // Handle popup menu when hovering over avatar

  // Closes menu when user clicks somewhere outside the dropdown area
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Small delay before close so mouse has time to move from avatar into menu
  const handleMouseEnter = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  }, []);

  // Handler for signing out current user
  const handleSignOut = () => {
    localStorage.removeItem(storageKeys.currentUser);
    setUser(null);
    setOpen(false);
    router.push("/sign-in");
  };

  // State for first letter of user's name to display in avatar
  const initial = user?.name?.charAt(0).toUpperCase() ?? "?";

  // State for popup menu navigation links based on user role
  const menuItems =
    user?.role === "hirer"
      ? [
          { label: "Edit Profile", href: "/hirer-dashboard?section=profile" },
          { label: "My Dashboard", href: "/hirer-dashboard?section=overview" },
          {
            label: "My Bookings/Applications",
            href: "/hirer-dashboard?section=bookings",
          },
        ]
      : [
          { label: "Edit Profile", href: "/vendor-dashboard?section=profile" },
          { label: "My Dashboard", href: "/vendor-dashboard" },
          { label: "Manage Applicants", href: "/vendor-dashboard" },
        ];

  // Display of navigation bar
  return (
    <nav className="w-full bg-gray-50 border-b border-gray-200">
      <div className="max-w-5xl mx-auto px-6 py-2 flex items-center gap-2">
        {/** Top navigation bar core components */}
        <Link href="/" className={navLink}>
          Home
        </Link>
        <Link href="/about" className={navLink}>
          About
        </Link>
        <Link href="/contact" className={navLink}>
          Contact
        </Link>

        <div className="ml-auto flex items-center gap-2">
          {/** If user is logged in show avatar with extra links in popup menu */}
          {user ? (
            <div
              ref={menuRef}
              className="relative"
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <button className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt="avatar"
                    className="w-7 h-7 rounded-full object-cover flex-shrink-0 border border-gray-200"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                    {initial}
                  </span>
                )}
                <span className="text-sm font-semibold text-gray-700 max-w-[120px] truncate">
                  {user.name}
                </span>
                <svg
                  className={`w-3.5 h-3.5 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`}
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              {/* use pt-2 not mt-2, so no gap between avatar and menu, mouse wont miss */}
              {open && (
                <div className="absolute right-0 top-full w-52 pt-2 z-50">
                  <div className="bg-white border border-gray-100 rounded-xl shadow-lg py-1">
                    <div className="px-4 py-2.5 border-b border-gray-100 flex items-center gap-2.5">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt="avatar"
                          className="w-8 h-8 rounded-full object-cover flex-shrink-0 border border-gray-100"
                        />
                      ) : (
                        <span className="w-8 h-8 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                          {initial}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-gray-800 truncate">
                          {user.name}
                        </p>
                        <p className="text-[10px] text-gray-400 capitalize">
                          {user.role}
                        </p>
                      </div>
                    </div>

                    {/** Popup menu links */}
                    {menuItems.map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600 transition-colors"
                      >
                        {item.label}
                      </Link>
                    ))}

                    <div className="border-t border-gray-100 mt-1" />

                    {/** Sign out button */}
                    <button
                      onClick={handleSignOut}
                      className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /** If user is logged out, show sign in link for signed up users and sign up link for new users */
            <>
              <Link href="/sign-in" className={navLink}>
                Sign In
              </Link>
              <Link href="/sign-up" className={navLink}>
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
