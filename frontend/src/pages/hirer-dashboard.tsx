import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { storageKeys, readStorage } from "@/lib/storage";
import FavouriteVenues from "./favourite-venues";
import Bookings from "./hirer-bookings";
import VenueList from "@/components/venue-list";
import { User } from "@/lib/common-datatypes";
import HirerReputationView from "@/components/hirer-reputation";
import {
  ComplianceDoc,
  MAX_UPLOAD_FILE_SIZE,
  SUPPORTED_FILE_TYPES,
  Venue,
} from "@/lib/common-datatypes";
import { venueApi } from "@/lib/api/venue-api";
import { favouriteApi } from "@/lib/api/favourite-venue-api";
import { ApiHirerBooking, bookingApi } from "@/lib/api/booking-api";
import { complianceApi } from "@/lib/api/compliance-document-api";
import { UserReputationResponse, userApi } from "@/lib/api/user-api";
import { authApi } from "@/lib/api/auth-api";
import { ALL_COMPLIANCE_DOCUMENTS } from "../lib/common-datatypes";

// Nav items
const navItems = [
  { key: "overview", label: "Overview" },
  { key: "profile", label: "Profile" },
  { key: "venues", label: "Browse Venues" },
  { key: "preferred", label: "Preferred Venues" },
  { key: "bookings", label: "Bookings" },
  { key: "history", label: "Reputation & History" },
];

export default function HirerDashboard() {
  // States for routing
  const router = useRouter();
  const [activeSection, setActiveSection] = useState("overview");

  /* Loads specific tab when dashboard is entered and valid
   * section was given in query
   */
  useEffect(() => {
    if (!router.isReady) {
      return;
    }

    const section = router.query.section;
    const nextSection =
      typeof section === "string" &&
      new Set(navItems.map((item) => item.key)).has(section)
        ? section
        : "overview";

    setActiveSection(nextSection);
  }, [router.isReady, router.query.section]);

  // States for current user
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentUserLoaded, setCurrentUserLoaded] = useState(false);

  // States for venues
  const [venues, setVenues] = useState<Venue[]>([]);
  const [venuesLoaded, setVenuesLoaded] = useState<boolean>(false);

  // States for favourites
  const [favouriteVenueIds, setFavouriteVenueIds] = useState<number[]>([]);
  const [favouritesLoaded, setFavouritesLoaded] = useState<boolean>(false);

  // States for bookings
  const [bookings, setBookings] = useState<ApiHirerBooking[]>([]);
  const [bookingsLoaded, setBookingsLoaded] = useState<boolean>(false);

  // States for compliance docs
  const [complianceDocs, setComplianceDocs] = useState<ComplianceDoc[]>([]);
  const [complianceDocsLoaded, setComplianceDocsLoaded] =
    useState<boolean>(false);

  // States for reputation & history tab
  const [complianceScore, setComplianceScore] = useState<number>(0);
  const [reputation, setReputation] = useState<UserReputationResponse | null>(
    null,
  );
  const [reputationLoaded, setReputationLoaded] = useState<boolean>(false);
  const [reputationFetchLoading, setReputationFetchLoading] =
    useState<boolean>(false);

  // Booking success message
  const [successMessage, setSuccessMessage] = useState("");

  // Venues loading state
  const [venuesFetchLoading, setVenuesFetchLoading] = useState(false);

  // Load user
  useEffect(() => {
    const user = readStorage<User | null>(storageKeys.currentUser, null);
    setCurrentUser(user);
    setCurrentUserLoaded(true);
  }, []);

  // Get venues
  useEffect(() => {
    let ignore = false;

    async function fetchVenues() {
      setVenuesLoaded(false);
      setVenuesFetchLoading(true);

      try {
        const res = await venueApi.getAll();

        if (ignore) return;

        setVenues(res);
      } finally {
        if (!ignore) {
          setVenuesLoaded(true);
          setVenuesFetchLoading(false);
        }
      }
    }

    fetchVenues();

    return () => {
      ignore = true;
    };
  }, []);

  // Load favourites
  useEffect(() => {
    let ignore = false;

    async function fetchFavourites() {
      setFavouritesLoaded(false);

      try {
        const res = await favouriteApi.getAll();

        if (ignore) return;

        setFavouriteVenueIds(res.map((favVenue) => favVenue.venue.id));

        // Local fallback
      } catch {
        // Local fallback
      } finally {
        if (!ignore) {
          setFavouritesLoaded(true);
        }
      }
    }

    fetchFavourites();

    return () => {
      ignore = true;
    };
  }, []);

  // Bookings loading state
  const [bookingsFetchLoading, setBookingsFetchLoading] = useState(false);

  // Get my bookings
  useEffect(() => {
    let ignore = false;

    async function fetchBookings() {
      setBookingsLoaded(false);
      setBookingsFetchLoading(true);

      try {
        const res = await bookingApi.getHirerBookings();

        if (ignore) return;

        setBookings(res);

        // Local fallback
      } catch {
        // Local fallback
      } finally {
        if (!ignore) {
          setBookingsLoaded(true);
          setBookingsFetchLoading(false);
        }
      }
    }

    fetchBookings();

    return () => {
      ignore = true;
    };
  }, []);

  // Load docs
  useEffect(() => {
    let ignore = false;

    async function fetchDocs() {
      setComplianceDocsLoaded(false);

      try {
        const res = await complianceApi.getMine();

        if (ignore) return;

        setComplianceDocs(res.documents);
        setComplianceScore(res.complianceScore);

        // Local fallback
      } catch {
        // Local fallback
      } finally {
        if (!ignore) {
          setComplianceDocsLoaded(true);
        }
      }
    }

    fetchDocs();

    return () => {
      ignore = true;
    };
  }, []);

  // Venues by id
  const venuesById = useMemo(
    () => new Map(venues.map((venue: Venue) => [venue.id, venue])),
    [venues],
  );

  // Favourite venues
  const favouriteVenues = useMemo<Venue[]>(
    () =>
      favouriteVenueIds
        .map((id) => venuesById.get(id))
        .filter((venue): venue is Venue => Boolean(venue)),
    [favouriteVenueIds, venuesById],
  );

  // Load reputation
  useEffect(() => {
    let ignore = false;

    async function fetchReputation() {
      setReputationLoaded(false);
      setReputationFetchLoading(true);

      try {
        const res = await userApi.getReputation();

        if (!ignore) setReputation(res);
      } catch {
        if (!ignore) setReputation(null);
      } finally {
        if (!ignore) {
          setReputationLoaded(true);
          setReputationFetchLoading(false);
        }
      }
    }

    fetchReputation();

    return () => {
      ignore = true;
    };
  }, []);

  if (!currentUserLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    router.push("/sign-in");
    return null;
  }

  // Wait for storage
  if (!venuesLoaded || !favouritesLoaded || !bookingsLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-400">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // Toggle favourite
  const toggleFavouriteVenue = async (venueId: number) => {
    const isRemoving = favouriteVenueIds.includes(venueId);

    // Update now
    setFavouriteVenueIds((prev: number[]) =>
      isRemoving ? prev.filter((id) => id !== venueId) : [...prev, venueId],
    );

    try {
      if (isRemoving) {
        // Remove favourite
        await favouriteApi.remove(venueId);
      } else {
        // Add favourite
        await favouriteApi.add(venueId);
      }
      // Local fallback
    } catch {
      // Local fallback
    }
  };

  // Reorders favourites
  const reorderFavourites = async (reordered: Venue[]) => {
    const reorderedIds = reordered.map((venue) => venue.id);
    const previousFavouriteIds = favouriteVenueIds;

    setFavouriteVenueIds(reorderedIds);

    try {
      const result = await favouriteApi.updateOrder(reorderedIds);
    } catch (error) {
      setFavouriteVenueIds(previousFavouriteIds);
      alert("Reordering venues failed.");
    }
  };

  // Send booking
  const createBooking = async (
    venueId: number,
    eventName: string,
    numGuests: number,
    startDate: string,
    endDate: string,
    hirerNote: string,
  ) => {
    // Check input
    if (!eventName.trim()) return;
    if (numGuests <= 0) return;
    if (new Date(startDate) >= new Date(endDate)) return;

    try {
      const res = await bookingApi.create({
        venueId,
        eventName,
        numGuests,
        startAt: startDate,
        endAt: endDate,
        hirerNote: hirerNote.trim() || undefined,
      });

      if (res) {
        // Update state
        setBookings((prev: ApiHirerBooking[]) => [...prev, res]);

        // Show success message
        setSuccessMessage(
          "Booking application sent successfully. Response time differs from vendor to vendor but can generally take up to 5 business days.",
        );

        // Scroll to top to see success message
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });

        // Toggle success message after 5 seconds
        setTimeout(() => {
          setSuccessMessage("");
        }, 5000);
      }
    } catch {
      alert("Failed to make booking. Try again later.");
    }
  };

  // Cancel booking
  const cancelBooking = async (bookingId: number) => {
    const currentDate = new Date();

    // Find booking
    const safeBookings = Array.isArray(bookings) ? bookings : [];
    const bookingToCancel = safeBookings.find((b) => b.id === bookingId);

    if (!bookingToCancel) {
      console.error("Booking not found (id: " + bookingId + ")");
      return;
    }

    try {
      // Try backend first
      const res = await bookingApi.cancel(bookingId);

      // Update booking list
      setBookings((prev: ApiHirerBooking[]) =>
        prev.map((b) => (b.id === bookingId ? res : b)),
      );
    } catch {
      alert("Cancelling booking failed. Try again later.");
    }
  };

  // Update name
  const handleProfileSave = (updatedUser: User) => {
    setCurrentUser(updatedUser);
  };

  // Sign out
  const handleSignOut = async () => {
    try {
      await authApi.signOut();

      router.push("/sign-in");
    } catch {
      alert("Signing out failed. Try again later.");
    }
  };

  // Upload doc
  const handleComplianceDocUpload = async (
    documentType: string,
    file: File,
  ) => {
    // Don't allow wrong file types
    if (!SUPPORTED_FILE_TYPES.includes(file.type)) {
      setSuccessMessage("");
      alert(
        "Unsupported file type. Please upload one of the following types: PDF, JPG, PNG.",
      );
      return;
    }

    // Don't allow too big files
    if (file.size > MAX_UPLOAD_FILE_SIZE) {
      setSuccessMessage("");
      alert("File size must not exceed 2 MB.");
      return;
    }

    try {
      // Upload file
      const res = await complianceApi.upload(documentType, file);

      // Use backend result
      setComplianceDocs((prev) => [
        ...prev.filter((doc) => doc.documentType !== res.documentType),
        res,
      ]);

      const refreshed = await complianceApi.getMine();
      setComplianceScore(refreshed.complianceScore);
    } catch {
      alert("Uploading document failed");
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/** Sidebar */}
      <aside className="w-60 bg-white border-r border-gray-100 flex flex-col py-8 px-4 flex-shrink-0">
        {/** Header */}
        <Link href="/" className="flex items-center group mb-10">
          <span className="flex items-center gap-1 border border-gray-300 rounded-full px-3 py-1 text-sm font-bold text-gray-800 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-colors">
            <img
              src="/images/icon-home.svg"
              alt="home"
              className="w-4 h-4 flex-shrink-0 group-hover:brightness-0 group-hover:invert"
              style={{ display: "block", marginTop: "-1px" }}
            />
            Venue Vendors
          </span>
        </Link>

        {/** Navigation bar */}
        <nav className="flex flex-col gap-1 flex-1">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => setActiveSection(item.key)}
              className={`text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeSection === item.key
                  ? "bg-blue-600 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/** Sign out button */}
        <button
          onClick={handleSignOut}
          className="text-left px-4 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors mt-4"
        >
          Sign Out
        </button>
      </aside>

      {/** Main content displaying active section */}
      <main className="flex-1 px-4 sm:px-6 lg:px-10 py-6 sm:py-8 overflow-y-auto min-w-0">
        {/** Success message in case of booking submission */}
        {successMessage && (
          <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {successMessage}
          </div>
        )}

        {/** Welcome text */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back,{" "}
            <span className="text-blue-600">{currentUser.firstName}</span>!
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Here&apos;s your hirer dashboard. Use the sidebar to navigate.
          </p>
        </div>

        {/** Show active section */}
        <div key={activeSection} className="section-enter">
          {/** Overview section */}
          {activeSection === "overview" && (
            /** Saved venues, booking stats */
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: "Saved Venues", value: favouriteVenueIds.length },
                {
                  label: "Pending Bookings",
                  value: bookings.filter(
                    (booking) => booking.status === "pending",
                  ).length,
                },
                {
                  label: "Confirmed Bookings",
                  value: bookings.filter(
                    (booking) => booking.status === "confirmed",
                  ).length,
                },
              ].map((card) => (
                <div
                  key={card.label}
                  className="bg-white rounded-xl border border-gray-100 p-6"
                >
                  <p className="text-xs text-gray-400 mb-1">{card.label}</p>
                  <p className="text-3xl font-bold text-blue-600">
                    {card.value}
                  </p>
                </div>
              ))}

              {/** Quick links for navigation */}
              <div className="col-span-1 sm:col-span-3 bg-white rounded-xl border border-gray-100 p-6">
                <h2 className="text-sm font-semibold text-gray-700 mb-2">
                  Quick Links
                </h2>
                {/* Improve spacing — wrap on small screens */}
                <div className="flex flex-wrap gap-2">
                  {navItems.slice(1).map((item) => (
                    <button
                      key={item.key}
                      onClick={() => setActiveSection(item.key)}
                      className="px-4 py-2 text-xs font-medium border border-gray-200 rounded-full text-gray-600 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/** Profile section */}
          {activeSection === "profile" && (
            <ProfileSection
              onSave={handleProfileSave}
              complianceDocs={complianceDocs}
              complianceScore={complianceScore}
              onUploadComplianceDoc={handleComplianceDocUpload}
            />
          )}

          {/** Browse venues section */}
          {activeSection === "venues" && (
            <div>
              {venuesFetchLoading && (
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-gray-400">Loading venues...</p>
                </div>
              )}
              <VenueListSection
                venues={venues}
                favouriteVenueIds={favouriteVenueIds}
                onToggleFavourite={toggleFavouriteVenue}
                onBook={createBooking}
              />
            </div>
          )}

          {/** Preferred venues section */}
          {activeSection === "preferred" && (
            <FavouriteVenues
              venues={favouriteVenues}
              onRemoveClick={toggleFavouriteVenue}
              onReorder={reorderFavourites}
              onBook={createBooking}
            />
          )}

          {/** Bookings section */}
          {activeSection === "bookings" && (
            <div>
              {bookingsFetchLoading && (
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-gray-400">Loading bookings...</p>
                </div>
              )}
              <Bookings
                bookings={bookings.toReversed()}
                venues={venues}
                onCancelBooking={cancelBooking}
              />
            </div>
          )}

          {/** Reputation and history section */}
          {activeSection === "history" && (
            <HirerReputationView
              bookings={bookings.toReversed()}
              onCancelBooking={cancelBooking}
              venues={venues}
              complianceScore={complianceScore}
              reputation={reputation}
              reputationLoaded={reputationLoaded}
              reputationFetchLoading={reputationFetchLoading}
            />
          )}
        </div>
      </main>
    </div>
  );
}

interface ProfileSectionProps {
  onSave: (updatedUser: User) => void;
  complianceDocs: ComplianceDoc[];
  complianceScore: number;
  onUploadComplianceDoc: (documentType: string, file: File) => void;
}

function ProfileSection({
  onSave,
  complianceDocs,
  complianceScore,
  onUploadComplianceDoc,
}: ProfileSectionProps) {
  // User profile states
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [email, setEmail] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [joinedDate, setJoinedDate] = useState("");
  // Editing states
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Load profile
  useEffect(() => {
    let ignore = false;

    async function loadProfile() {
      try {
        const res = await userApi.getMe();

        if (ignore) return;

        const user = res;
        // Map user fields
        setFirstName(String(user.firstName ?? user.firstName ?? ""));
        setLastName(String(user.lastName ?? user.lastName ?? ""));
        setPhone(String(user.phone ?? ""));
        setBio(String(user.bio ?? ""));
        setEmail(String(user.email ?? ""));
        setAvatar((user.avatarUrl ?? user.avatarUrl ?? null) as string | null);
        setJoinedDate(String(user.createdAt ?? user.createdAt ?? ""));
        return;
      } catch {
        // Local fallback
      }
    }

    loadProfile();

    return () => {
      ignore = true;
    };
  }, []);

  // Preview avatar
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result as string);
    reader.readAsDataURL(file);
  };

  // Save profile
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!firstName.trim()) {
      setError("Name cannot be empty.");
      return;
    }

    // Check phone
    if (phone && !/^[\d\s+\-().]{7,20}$/.test(phone)) {
      setError("Phone number contains invalid characters.");
      return;
    }

    try {
      const res = await userApi.updateMe({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
        bio: bio.trim(),
      });

      setSuccess("Profile updated successfully.");
      onSave(res);
      // Sync local
      const current = JSON.parse(
        localStorage.getItem(storageKeys.currentUser) || "{}",
      );
      localStorage.setItem(
        storageKeys.currentUser,
        JSON.stringify({
          ...current,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
        }),
      );
      return;
    } catch {
      // Local fallback
    }
  };

  // Mask email
  const maskedEmail = email
    ? email.replace(/^(.{3})([^@]*)(@.+)$/, (_, a, _b, c) => `${a}******${c}`)
    : "";

  // Avatar initials
  const initials = firstName
    .trim()
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="flex gap-6 items-start">
      <div className="bg-white rounded-xl border border-gray-100 p-6 flex flex-col items-center gap-4 w-52 flex-shrink-0">
        {/** Avatar */}
        <div className="w-24 h-24 rounded-full overflow-hidden bg-blue-100 flex items-center justify-center border-2 border-blue-200">
          {avatar ? (
            <img
              src={avatar}
              alt="avatar"
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-2xl font-bold text-blue-500">
              {initials || "?"}
            </span>
          )}
        </div>

        {/** Upload photo as avatar */}
        <label className="cursor-pointer text-xs font-medium text-blue-600 border border-blue-200 rounded-full px-4 py-1.5 hover:bg-blue-600 hover:text-white transition-colors">
          Upload Photo
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarChange}
          />
        </label>

        {/** Removes photo from avatar */}
        {avatar && (
          <button
            type="button"
            onClick={() => setAvatar(null)}
            className="text-xs text-gray-400 hover:text-red-500 transition-colors"
          >
            Remove photo
          </button>
        )}

        {/** Show account type */}
        <div className="mt-2 w-full text-center">
          <p className="text-xs text-gray-400 mb-1">Account type</p>
          <span className="text-xs font-semibold text-blue-600 bg-blue-50 border border-blue-100 rounded-full px-3 py-1">
            Hirer
          </span>
        </div>

        {/** Show join date */}
        <div className="w-full text-center">
          <p className="text-xs text-gray-400 mb-1">Member since</p>
          <p className="text-xs font-medium text-gray-600">
            {joinedDate
              ? new Date(joinedDate).toLocaleDateString("en-AU", {
                  year: "numeric",
                  month: "short",
                })
              : "—"}
          </p>
        </div>
      </div>

      {/** Edit profile section */}
      <div className="bg-white rounded-xl border border-gray-100 p-8 flex-1 max-w-lg">
        <h2 className="text-base font-semibold text-gray-800 mb-6">
          Edit Profile
        </h2>
        {/** Form to edit profile */}
        <form onSubmit={handleSave} className="flex flex-col gap-5">
          {/** Name */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">Name</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-blue-500"
            />
          </div>
          {/** Phone number */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="04XXXXXXXX"
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-blue-500"
            />
          </div>
          {/** Bio */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">
              Bio <span className="text-gray-300">(optional)</span>
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell vendors a bit about yourself..."
              rows={3}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>
          {/** Email */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">
              Email <span className="text-gray-300">(cannot be changed)</span>
            </label>
            <input
              type="text"
              value={maskedEmail}
              disabled
              className="w-full border border-gray-100 rounded-lg px-4 py-2.5 text-sm text-gray-400 bg-gray-50 cursor-not-allowed"
            />
          </div>
          {/** Password */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">
              Password{" "}
              <span className="text-gray-300">(cannot be changed)</span>
            </label>
            <input
              type="password"
              value="placeholder"
              disabled
              className="w-full border border-gray-100 rounded-lg px-4 py-2.5 text-sm text-gray-400 bg-gray-50 cursor-not-allowed"
            />
          </div>

          {/** Show error/success message */}
          {error && <p className="text-xs text-red-500">{error}</p>}
          {success && <p className="text-xs text-blue-600">{success}</p>}

          {/** Save changes button */}
          <button
            type="submit"
            className="w-full bg-blue-600 text-white text-sm font-semibold py-2.5 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Save Changes
          </button>
        </form>
      </div>

      {/** Compliance docs section */}
      <div className="bg-white rounded-xl border border-gray-100 p-8 flex-1 max-w-lg">
        <h2 className="text-base font-semibold text-gray-800 mb-2">
          Compliance Documents
        </h2>

        <p className="text-sm text-gray-500 mb-4">
          Upload compliance documents to improve your credibility score and
          increase your chances of successful hiring applications.
        </p>

        {/** Show credibility score based on compliance docs */}
        <div className="mb-4 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700">
          Credibility Score:{" "}
          <span className="font-semibold">{complianceScore}%</span>
        </div>

        {/** Render compliance docs list */}
        <div className="flex flex-col gap-4">
          {ALL_COMPLIANCE_DOCUMENTS.map((doc) => {
            const uploadedDoc = complianceDocs.find(
              (doc) => doc.documentType === doc.documentType,
            );

            return (
              <div
                key={doc.documentType}
                className="rounded-lg border border-gray-200 p-4 flex flex-col gap-2"
              >
                <p>{doc.label}</p>
                <p>{doc.required ? "Required" : "Optional"}</p>

                <div className="flex items-center justify-between gap-4">
                  {/** Upload button */}
                  <label className="cursor-pointer rounded-full border border-blue-200 px-4 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-600 hover:text-white transition-colors">
                    Upload
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        onUploadComplianceDoc(doc.documentType, file);
                        e.currentTarget.value = "";
                      }}
                    />
                  </label>
                </div>

                {/** Show uploaded doc file and date or placeholder */}
                <div className="text-xs text-gray-500">
                  {uploadedDoc ? (
                    <>
                      Uploaded:{" "}
                      {new Date(uploadedDoc.uploadedAt).toLocaleDateString()}
                      {uploadedDoc.fileName ? ` • ${uploadedDoc.fileName}` : ""}
                    </>
                  ) : (
                    "No file uploaded yet."
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface VenueListSectionProps {
  venues: Venue[];
  favouriteVenueIds: number[];
  onToggleFavourite: (venueId: number) => void;
  onBook: (
    venueId: number,
    eventName: string,
    numGuests: number,
    startDate: string,
    endDate: string,
    hirerNote: string,
  ) => void;
}

function VenueListSection({
  venues,
  favouriteVenueIds,
  onToggleFavourite,
  onBook,
}: VenueListSectionProps) {
  return (
    <div>
      {/** Decription of tab */}
      <p className="text-sm text-gray-700 mb-2">
        Browse through our premium collection of venues across the whole of
        Australia and find the venue that suits Your next event best.
      </p>

      {/** Venues list */}
      <VenueList
        items={venues}
        favouriteVenueIdSet={favouriteVenueIds}
        onToggleFavourite={onToggleFavourite}
        onBook={onBook}
      />
    </div>
  );
}
