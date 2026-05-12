import Link from "next/link";

// Header component
export default function Header() {
  return (
    <header className="w-full bg-white border-b border-gray-200">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-end gap-3">
        {/** Logo display */}
        <img
          src="/images/logo.png"
          alt="Venue Vendors logo"
          className="h-12 w-12 object-contain"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
        {/** Title display with link to landing page */}
        <Link
          href="/"
          className="text-lg font-bold text-gray-900 tracking-tight"
        >
          <span className="text-4xl">V</span>enue Vendors
        </Link>
      </div>
    </header>
  );
}
