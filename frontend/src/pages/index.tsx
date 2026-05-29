import Header from "../components/header";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import Link from "next/link";
import { useState, useEffect } from "react";

// Hero slides for landing page animation
const heroSlides = [
  "/images/ibrahim-boran-m8YjB0noWiY-unsplash.jpg",
  "/images/seth-reese-lA2qXhn4L2A-unsplash.jpg",
  "/images/evangeline-shaw-nwLTVwb7DbU-unsplash.jpg",
];

// Section display hero slides animation
function HeroSection() {
  // State to store current hero slide
  const [current, setCurrent] = useState(0);

  // Update hero slide every 4 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % heroSlides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative w-full h-[420px] overflow-hidden text-white">
      {/** Image display */}
      {heroSlides.map((src, i) => (
        <img
          key={src}
          src={src}
          alt=""
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000"
          style={{ opacity: i === current ? 1 : 0 }}
        />
      ))}

      <div className="absolute inset-0 bg-black/40" />

      <div className="relative z-10 max-w-5xl mx-auto px-6 h-full flex flex-col items-center justify-center text-center">
        <span className="text-xs font-semibold tracking-widest uppercase text-white/70 mb-4 border border-white/30 px-3 py-1 rounded-full">
          Melbourne&apos;s Venue Hiring Platform
        </span>

        <h1 className="text-5xl sm:text-6xl font-extrabold leading-tight mb-5 drop-shadow-lg">
          Find & Hire
          <br />
          <span className="text-blue-300">the Perfect Venue</span>
        </h1>

        <p className="text-white/80 max-w-lg mb-8 text-base leading-relaxed">
          Connect with quality event spaces across Melbourne. Browse, compare,
          and apply — all in one place.
        </p>

        {/** Links */}
        <div className="flex gap-4 flex-wrap justify-center">
          <Link
            href="/sign-in"
            className="bg-white text-blue-700 font-semibold px-7 py-3 rounded-full hover:bg-blue-50 transition shadow"
          >
            Get Started
          </Link>
          <Link
            href="/sign-up"
            className="border border-white/60 text-white font-semibold px-7 py-3 rounded-full hover:bg-white/10 transition"
          >
            Create Account
          </Link>
        </div>

        {/** Change slide button */}
        <div className="flex gap-2 mt-10">
          {heroSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === current ? "bg-white w-6" : "bg-white/40 w-1.5"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// Intro section component
function IntroSection() {
  return (
    <section className="py-14 bg-white">
      <div className="max-w-5xl mx-auto px-6 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          What is Venue Vendors?
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Venue Vendors is a Melbourne-based platform that makes it easy to find
          and hire event spaces. Whether you are organising a wedding, a
          corporate conference, or a live concert, we help you connect with the
          right venue and manage your application smoothly.
        </p>
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-8 text-left">
          <div className="p-5 border border-gray-100 rounded-lg">
            <img
              src="/images/icon-browse.svg"
              alt="Browse"
              className="w-10 h-10 mb-3"
            />
            <h3 className="font-semibold text-gray-800 mb-1">Browse Venues</h3>
            <p className="text-sm text-gray-500">
              Search by name, location, capacity or event type to find the right
              fit.
            </p>
          </div>
          <div className="p-5 border border-gray-100 rounded-lg">
            <img
              src="/images/icon-apply.svg"
              alt="Apply"
              className="w-10 h-10 mb-3"
            />
            <h3 className="font-semibold text-gray-800 mb-1">
              Submit Applications
            </h3>
            <p className="text-sm text-gray-500">
              Fill in your event details and apply directly to your preferred
              venue.
            </p>
          </div>
          <div className="p-5 border border-gray-100 rounded-lg">
            <img
              src="/images/icon-confirm.svg"
              alt="Confirm"
              className="w-10 h-10 mb-3"
            />
            <h3 className="font-semibold text-gray-800 mb-1">Get Confirmed</h3>
            <p className="text-sm text-gray-500">
              Vendors review your application and confirm your booking when
              approved.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// Hardcoded preview venues
const previewVenues = [
  {
    img: "/images/ibrahim-boran-m8YjB0noWiY-unsplash.jpg",
    name: "Wedding Venue North",
    location: "North Melbourne",
    capacity: 250,
    price: 1200,
  },
  {
    img: "/images/seth-reese-lA2qXhn4L2A-unsplash.jpg",
    name: "Concert Venue South",
    location: "South Melbourne",
    capacity: 520,
    price: 1500,
  },
  {
    img: "/images/evangeline-shaw-nwLTVwb7DbU-unsplash.jpg",
    name: "Conference Venue West",
    location: "West Melbourne",
    capacity: 20,
    price: 500,
  },
];

// Display preview venues component
function VenuePreviewSection() {
  return (
    <section className="py-14 bg-gray-50">
      <div className="max-w-5xl mx-auto px-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Featured Venues
        </h2>
        <p className="text-gray-500 mb-8">
          A sample of spaces available on our platform.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {previewVenues.map((v) => (
            <div
              key={v.name}
              className="bg-white rounded-lg overflow-hidden border border-gray-200 shadow-sm transition-transform duration-200 hover:scale-105 hover:shadow-md"
            >
              <img
                src={v.img}
                alt={v.name}
                className="w-full h-40 object-cover"
              />
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 mb-1">{v.name}</h3>
                <p className="text-sm text-gray-500 mb-2">{v.location}</p>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Up to {v.capacity} guests</span>
                  <span className="font-medium">${v.price}/day</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Show features for hirers component
function HirerSection() {
  return (
    <section className="py-14 bg-white">
      <div className="max-w-5xl mx-auto px-6 flex flex-col sm:flex-row items-stretch gap-10">
        <img
          src="/images/hirer-section.jpg"
          alt="Hirers browsing venues"
          className="w-full sm:w-72 object-cover rounded-lg self-stretch"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
        <div>
          <span className="text-sm font-medium text-blue-600 uppercase tracking-wide">
            For Hirers
          </span>
          <h2 className="text-2xl font-bold text-gray-900 mt-1 mb-3">
            Organise Your Next Event
          </h2>
          <p className="text-gray-600 mb-4">
            As a hirer, you can browse available venues, save your favourites,
            and submit applications with all your event details. Track your
            booking status and build up your hiring reputation over time.
          </p>
          <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
            <li>Search and filter venues by location, capacity, and type</li>
            <li>Save and rank preferred venues</li>
            <li>Submit applications with event details</li>
            <li>View booking history and reputation</li>
          </ul>
        </div>
      </div>
    </section>
  );
}

// Show features for vendors component
function VendorSection() {
  return (
    <section className="py-14 bg-gray-50">
      <div className="max-w-5xl mx-auto px-6 flex flex-col sm:flex-row-reverse items-stretch gap-10">
        <img
          src="/images/vendor-section.jpg"
          alt="Vendor managing venues"
          className="w-full sm:w-72 object-cover rounded-lg self-stretch"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
        <div>
          <span className="text-sm font-medium text-green-600 uppercase tracking-wide">
            For Vendors
          </span>
          <h2 className="text-2xl font-bold text-gray-900 mt-1 mb-3">
            Manage Your Venues
          </h2>
          <p className="text-gray-600 mb-4">
            As a vendor, you can review incoming applications, check
            applicants&apos; hiring history and documents, and decide who gets
            to book your space.
          </p>
          <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
            <li>View and manage all booking applications</li>
            <li>Check applicant credibility and documents</li>
            <li>Accept or reject applications</li>
            <li>Block unavailable time periods</li>
          </ul>
        </div>
      </div>
    </section>
  );
}

// Sign-in/sign-up info component
function CTASection() {
  return (
    <section className="py-14 bg-blue-700 text-white text-center">
      <div className="max-w-5xl mx-auto px-6">
        <h2 className="text-2xl font-bold mb-3">Ready to get started?</h2>
        <p className="text-blue-100 mb-8">
          Sign in to browse venues and manage your bookings.
        </p>
        <div className="flex justify-center gap-4 flex-wrap">
          <Link
            href="/sign-in"
            className="bg-white text-blue-700 font-semibold px-6 py-2 rounded hover:bg-blue-50 transition"
          >
            Sign In
          </Link>
          <Link
            href="/sign-up"
            className="border border-white text-white font-semibold px-6 py-2 rounded hover:bg-blue-600 transition"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </section>
  );
}

// Home component displaying header, navbar, all sections and footer
export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <Navbar />

      <main className="flex-1 w-full">
        <HeroSection />
        <IntroSection />
        <VenuePreviewSection />
        <HirerSection />
        <VendorSection />
        <CTASection />
      </main>

      <Footer />
    </div>
  );
}
