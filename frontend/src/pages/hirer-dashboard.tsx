import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { storageKeys, readStorage } from "@/lib/storage";
import { useLocalStorageState } from "@/lib/custom-hooks";
import { ensureInitialVenues } from "@/data/sample-venues";
import FavouriteVenues from "./favourite-venues";
import Bookings from "./hirer-bookings";
import VenueList from "@/components/venue-list";
import { User } from "@/lib/common-datatypes";
import HirerReputationView from "@/components/hirer-reputation";
import {
  Booking,
  ComplianceDoc,
  LATE_BOOKING_CANCELLATION,
  MAX_UPLOAD_FILE_SIZE,
  SUPPORTED_FILE_TYPES,
  VendorComment,
  Venue,
} from "@/lib/common-datatypes";
import { createInitialComplianceDocs } from "@/data/compliance-docs";

// Constant for navigation items to load specific tab when entering dashboard
const navItems = [
  { key: "overview", label: "Overview" },
  { key: "profile", label: "Profile" },
  { key: "venues", label: "Browse Venues" },
  { key: "preferred", label: "Preferred Venues" },
  { key: "bookings", label: "Bookings" },
  { key: "history", label: "Reputation & History" },
];

// Hard-coded sample vendor comment for reputations & history tab
const exampleVendorComment: VendorComment = {
  id: 1,
  bookingId: 7,
  text: "Very professional and easy to work with. Communication was clear throughout the booking process, and the venue was left in excellent condition after the event.",
  createdAt: new Date().toISOString(),
};

// Hirer dashboard component/page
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

  // States for reputation & history tab
  const [reputationScore, setReputationScore] = useState<number>(0);
  const [vendorReviews, setVendorReviews] = useState<VendorComment[]>([
    exampleVendorComment,
  ]);

  // Success message state for booking application submissions
  const [successMessage, setSuccessMessage] = useState("");

  // Venues loading state
  const [venuesFetchLoading, setVenuesFetchLoading] = useState(false);

  // Load current user from localStorage
  useEffect(() => {
    ensureInitialVenues();

    const user = readStorage<User | null>(storageKeys.currentUser, null);
    setCurrentUser(user);
    setCurrentUserLoaded(true);
  }, []);

  // Use custom hook for reading/writing venues from/to local storage
  const {
    value: storedVenues,
    setValue: setStoredVenues,
    isLoaded: venuesLoaded,
  } = useLocalStorageState<Venue[]>(storageKeys.venues, []);

  // Get venues
  useEffect(() => {
    if (!venuesLoaded) return;

    async function fetchVenues() {
      setVenuesFetchLoading(true);
      try {
        const res = await fetch("/api/venues");
        if (res.ok) {
          const data = await res.json();
          const raw: Record<string, unknown>[] = Array.isArray(data)
            ? data
            : Array.isArray(data.venues)
            ? data.venues
            : [];

          const mapped: Venue[] = raw.map((v) => ({
            id: Number(v.id ?? v.venue_id ?? 0),
            vendorId: Number(v.vendorId ?? v.vendor_id ?? 0),
            name: String(v.name ?? ""),
            description: String(v.description ?? ""),
            address: String(v.address ?? ""),
            latitude: v.latitude != null ? Number(v.latitude) : undefined,
            longitude: v.longitude != null ? Number(v.longitude) : undefined,
            capacity: Number(v.capacity ?? 0),
            pricePerHour: Number(v.pricePerHour ?? v.price_per_hour ?? 0),
            imgUrl:
              v.imgUrl != null
                ? String(v.imgUrl)
                : v.imageUrl != null
                ? String(v.imageUrl)
                : v.image_url != null
                ? String(v.image_url)
                : undefined,
            isFeatured: Boolean(v.isFeatured ?? v.is_featured ?? false),
            isActive: Boolean(v.isActive ?? v.is_active ?? true),
            createdAt: String(v.createdAt ?? v.created_at ?? new Date().toISOString()),
            updatedAt: String(v.updatedAt ?? v.updated_at ?? new Date().toISOString()),
            // Map keywords
            keywords: Array.isArray(v.keywords)
              ? (v.keywords as unknown[]).map(String)
              : typeof v.keywords === "string"
              ? (v.keywords as string).split(",").map((s) => s.trim()).filter(Boolean)
              : Array.isArray(v.tags)
              ? (v.tags as unknown[]).map(String)
              : typeof v.tags === "string"
              ? (v.tags as string).split(",").map((s) => s.trim()).filter(Boolean)
              : undefined,
          }));

          setStoredVenues(mapped);
        }
        // Local fallback
      } catch {
        // Local fallback
      } finally {
        setVenuesFetchLoading(false);
      }
    }

    fetchVenues();
  }, [venuesLoaded]);

  // Use custom hook for reading/writing favourite venue ids of hirer from/to local storage
  const {
    value: favouriteVenueIds,
    setValue: setFavouriteVenueIds,
    isLoaded: favouritesLoaded,
  } = useLocalStorageState<number[]>(
    currentUser ? storageKeys.hirerFavourites(currentUser.id) : null,
    [],
  );

  // Load favourites
  useEffect(() => {
    if (!favouritesLoaded) return;

    async function fetchFavourites() {
      const token = localStorage.getItem("vv_token");
      try {
        const res = await fetch("/api/favourites", {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.ok) {
          const data = await res.json();
          const raw: Record<string, unknown>[] = Array.isArray(data)
            ? data
            : Array.isArray(data.favourites)
            ? data.favourites
            : [];

          // Get venue ids
          const ids = raw
            .map((f) => Number(f.venueId ?? f.venue_id ?? 0))
            .filter(Boolean);

          setFavouriteVenueIds(ids);
        }
        // Local fallback
      } catch {
        // Local fallback
      }
    }

    fetchFavourites();
  }, [favouritesLoaded]);

  // Use custom hook for reading/writing bookings from/to local storage
  const {
    value: storedBookings,
    setValue: setStoredBookings,
    isLoaded: bookingsLoaded,
  } = useLocalStorageState<Booking[]>(
    currentUser ? storageKeys.hirerBookings(currentUser.id) : null,
    [],
  );

  // Bookings loading state
  const [bookingsFetchLoading, setBookingsFetchLoading] = useState(false);

  // Get my bookings
  useEffect(() => {
    if (!bookingsLoaded) return;

    async function fetchBookings() {
      setBookingsFetchLoading(true);
      const token = localStorage.getItem("vv_token");
      try {
        const res = await fetch("/api/bookings/my", {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.ok) {
          const data = await res.json();
          const raw: Record<string, unknown>[] = Array.isArray(data)
            ? data
            : Array.isArray(data.bookings)
            ? data.bookings
            : [];

          const mapped: Booking[] = raw.map((b) => ({
            id: Number(b.id ?? b.booking_id ?? 0),
            hirerId: Number(b.hirerId ?? b.hirer_id ?? 0),
            venueId: Number(b.venueId ?? b.venue_id ?? 0),
            vendorId: Number(b.vendorId ?? b.vendor_id ?? 0),
            eventName: String(b.eventName ?? b.event_name ?? ""),
            numGuests: Number(b.numGuests ?? b.num_guests ?? 0),
            startAt: String(b.startAt ?? b.start_at ?? b.startDate ?? b.start_date ?? ""),
            endAt: String(b.endAt ?? b.end_at ?? b.endDate ?? b.end_date ?? ""),
            totalPrice: Number(b.totalPrice ?? b.total_price ?? 0),
            status: String(b.status ?? "pending") as Booking["status"],
            hirerNote: b.hirerNote != null
              ? String(b.hirerNote)
              : b.hirer_note != null
              ? String(b.hirer_note)
              : undefined,
            statusChangedAt: b.statusChangedAt != null
              ? String(b.statusChangedAt)
              : b.status_changed_at != null
              ? String(b.status_changed_at)
              : undefined,
            cancelledAt: b.cancelledAt != null
              ? String(b.cancelledAt)
              : b.cancelled_at != null
              ? String(b.cancelled_at)
              : undefined,
            createdAt: String(b.createdAt ?? b.created_at ?? new Date().toISOString()),
            updatedAt: String(b.updatedAt ?? b.updated_at ?? new Date().toISOString()),
          }));

          setStoredBookings(mapped);
        }
        // Local fallback
      } catch {
        // Local fallback
      } finally {
        setBookingsFetchLoading(false);
      }
    }

    fetchBookings();
  }, [bookingsLoaded]);

  // Use custom hook for reading/writing compliance docs from/to local storage
  const {
    value: complianceDocs,
    setValue: setComplianceDocs,
    isLoaded: complianceDocsLoaded,
  } = useLocalStorageState<ComplianceDoc[]>(
    currentUser ? storageKeys.hirerComplianceDocs(currentUser.id) : null,
    [],
  );

  /* If user does not have uploaded compliance docs yet,
   * create them from templates (without uploaded file) for
   * reputation score calculation
   */
  useEffect(() => {
    if (!currentUser || !complianceDocsLoaded) return;

    if (!Array.isArray(complianceDocs) || complianceDocs.length === 0) {
      setComplianceDocs(createInitialComplianceDocs(currentUser.id));
    }
  }, [currentUser, complianceDocsLoaded, complianceDocs, setComplianceDocs]);

  // Load docs
  useEffect(() => {
    if (!complianceDocsLoaded) return;

    async function fetchDocs() {
      const token = localStorage.getItem("vv_token");
      try {
        const res = await fetch("/api/compliance-docs", {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.ok) {
          const data = await res.json();
          const raw: Record<string, unknown>[] = Array.isArray(data)
            ? data
            : Array.isArray(data.documents)
            ? data.documents
            : [];

          // Skip if empty
          if (raw.length > 0) {
            const mapped: ComplianceDoc[] = raw.map((d) => ({
              id: Number(d.id ?? d.document_id ?? 0),
              hirerId: Number(d.hirerId ?? d.hirer_id ?? 0),
              documentType: String(d.documentType ?? d.document_type ?? ""),
              fileName: String(d.fileName ?? d.file_name ?? ""),
              mimeType: String(d.mimeType ?? d.mime_type ?? ""),
              sizeBytes: Number(d.sizeBytes ?? d.size_bytes ?? 0),
              fileData: d.fileData != null
                ? String(d.fileData)
                : d.file_data != null
                ? String(d.file_data)
                : undefined,
              score: Number(d.score ?? 0),
              required: Boolean(d.required ?? false),
              verified: Boolean(d.verified ?? false),
              uploadedAt: String(d.uploadedAt ?? d.uploaded_at ?? ""),
            }));
            setComplianceDocs(mapped);
          }
          // Local fallback
        }
      } catch {
        // Save document locally if backend is not ready
      }
    }

    fetchDocs();
  }, [complianceDocsLoaded]);

  // Calculates and updates reputation score of user
  const computeAndSetReputationScore = (documents: ComplianceDoc[]) => {
    // If no docs, set score to 0
    if (documents.length === 0) {
      setReputationScore(0);
      return;
    }

    // Sum up docs scores
    const totalScore = documents.reduce((sum, doc) => {
      if (!doc.uploadedAt || doc.uploadedAt === "") {
        return sum;
      }

      // Score can only be between 0 and 100
      const safeScore = Math.max(0, Math.min(100, doc.score ?? 0));
      return sum + safeScore;
    }, 0);

    // Calculate reputation score based on summed up scores and number of docs
    const reputationScore = Math.round(totalScore / documents.length);
    // Update state
    setReputationScore(reputationScore);
  };

  // Recalculate reputation score if complianceDocs state changes
  useEffect(() => {
    computeAndSetReputationScore(complianceDocs);
  }, [complianceDocs]);

  // Store venues by id with memo to prevent rerendering
  const venuesById = useMemo(
    () => new Map(storedVenues.map((venue: Venue) => [venue.id, venue])),
    [storedVenues],
  );

  // Store favourite venues by id with memo to prevent rerendering
  const favouriteVenues = useMemo<Venue[]>(
    () =>
      favouriteVenueIds
        .map((id) => venuesById.get(id))
        .filter((venue): venue is Venue => Boolean(venue)),
    [favouriteVenueIds, venuesById],
  );

  // Store bookings with memo to prevent rerendering
  const bookings = useMemo<Booking[]>(() => {
    // Check if storedBookings contains array
    // Had some issues with that
    const safeBookings = Array.isArray(storedBookings) ? storedBookings : [];

    // If user could not be loaded return empty array
    if (!currentUser) {
      return [];
    }

    // Return only bookings made by current user
    return safeBookings.filter((booking) => booking.hirerId === currentUser.id);
  }, [storedBookings, venuesById]);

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

  // Fix mobile layout — wait for all storage hooks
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

  // Toggles venue from hirer's favourites given its id
  const toggleFavouriteVenue = async (venueId: number) => {
    const isRemoving = favouriteVenueIds.includes(venueId);

    // Update now
    setFavouriteVenueIds((prev: number[]) =>
      isRemoving
        ? prev.filter((id) => id !== venueId)
        : [...prev, venueId],
    );

    const token = localStorage.getItem("vv_token");

    try {
      if (isRemoving) {
        // Remove favourite
        await fetch(`/api/favourites/${venueId}`, {
          method: "DELETE",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
      } else {
        // Add favourite
        await fetch("/api/favourites", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ venueId }),
        });
      }
      // Local fallback
    } catch {
      // Local fallback
    }
  };

  // Reorders favourites
  const reorderFavourites = (reordered: Venue[]) => {
    setFavouriteVenueIds(reordered.map((venue: Venue) => venue.id));
  };

  // Send booking
  const createBooking = async (
    venueId: number,
    eventName: string,
    numGuests: number,
    startDate: string,
    endDate: string,
    totalPrice: number,
  ) => {
    const vendorId = storedVenues.find((v) => v.id === venueId)?.vendorId;
    if (vendorId === undefined || vendorId === null) {
      console.error("No venue found with given venue id or venue has no vendor id.");
      return;
    }

    // Check input
    if (!eventName.trim()) return;
    if (numGuests <= 0) return;
    if (new Date(startDate) >= new Date(endDate)) return;

    // Local fallback
    const localBooking: Booking = {
      id: Date.now(),
      hirerId: currentUser.id,
      venueId,
      vendorId,
      eventName,
      numGuests,
      startAt: startDate,
      endAt: endDate,
      totalPrice,
      status: "pending",
      createdAt: Date.now().toString(),
      updatedAt: Date.now().toString(),
    };

    let bookingToSave = localBooking;

    const token = localStorage.getItem("vv_token");

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          venueId,
          hirerId: currentUser.id,
          eventName,
          numGuests,
          startAt: startDate,
          endAt: endDate,
          totalPrice,
          status: "pending",
        }),
      });

      if (res.ok) {
        const data = await res.json();
        // Use backend id
        if (data && data.id) {
          bookingToSave = {
            ...localBooking,
            id: data.id,
            vendorId: data.vendorId ?? vendorId,
            createdAt: data.createdAt ?? localBooking.createdAt,
            updatedAt: data.updatedAt ?? localBooking.updatedAt,
          };
        }
      }
      // Local fallback
    } catch {
      // Local fallback
    }

    // Update state (and local storage)
    setStoredBookings((prev: Booking[]) => [...prev, bookingToSave]);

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
  };

  // Cancel booking
  const cancelBooking = async (bookingId: number) => {
    const currentDate = new Date();

    // Find booking
    const safeBookings = Array.isArray(storedBookings) ? storedBookings : [];
    const bookingToCancel = safeBookings.find((b) => b.id === bookingId);

    if (!bookingToCancel) {
      console.error("Booking not found (id: " + bookingId + ")");
      return;
    }

    // Check late cancellation
    const startDate = Date.parse(bookingToCancel.startAt);
    const diffMs = startDate - currentDate.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);

    // Late cancellation could be used in the future to
    // check whether the user still needs to pay
    const localStatus: Booking["status"] =
      diffDays < LATE_BOOKING_CANCELLATION ? "cancelled_late" : "cancelled";

    // Local fallback
    let finalBooking: Booking = {
      ...bookingToCancel,
      cancelledAt: currentDate.toISOString(),
      status: localStatus,
    };

    const token = localStorage.getItem("vv_token");

    try {
      // Try backend first
      const res = await fetch(`/api/bookings/${bookingId}/cancel`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (res.ok) {
        const data = await res.json();
        // Use backend status
        if (data && data.status) {
          finalBooking = {
            ...finalBooking,
            status: (data.status as Booking["status"]) ?? localStatus,
            cancelledAt: data.cancelledAt ?? finalBooking.cancelledAt,
          };
        }
      }
      // Local fallback
    } catch {
      // Local fallback
    }

    // Update booking list
    setStoredBookings((prev: Booking[]) =>
      prev.map((b) => (b.id === bookingId ? finalBooking : b)),
    );
  };

  // Updates name of current user when profile is edited
  const handleProfileSave = (newName: string) => {
    setCurrentUser((prev) => (prev ? { ...prev, name: newName } : prev));
  };

  // Handles sign out of current user
  const handleSignOut = () => {
    localStorage.removeItem(storageKeys.currentUser);
    router.push("/sign-in");
  };

  // Upload doc
  const handleComplianceDocUpload = async (docId: number, file: File) => {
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

    // Calculate score
    let score = 100;
    if (file.size <= 1024) {
      score -= 90;
    }

    // Image check not implemented yet for calculation

    const uploadedAt = new Date().toISOString();
    const docType = complianceDocs.find((d) => d.id === docId)?.documentType ?? "";
    const token = localStorage.getItem("vv_token");

    try {
      // Upload file
      const formData = new FormData();
      formData.append("file", file);
      formData.append("documentType", docType);
      if (currentUser?.id) formData.append("hirerId", String(currentUser.id));

      const res = await fetch("/api/compliance-docs", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        // Use backend result
        if (data && (data.id || data.document_id)) {
          setComplianceDocs((prev) =>
            prev.map((doc) =>
              doc.id === docId
                ? {
                    ...doc,
                    id: Number(data.id ?? data.document_id ?? doc.id),
                    uploadedAt: String(data.uploadedAt ?? data.uploaded_at ?? uploadedAt),
                    fileName: String(data.fileName ?? data.file_name ?? file.name),
                    mimeType: String(data.mimeType ?? data.mime_type ?? file.type),
                    sizeBytes: Number(data.sizeBytes ?? data.size_bytes ?? file.size),
                    verified: Boolean(data.verified ?? false),
                    score: Number(data.score ?? score),
                  }
                : doc,
            ),
          );
          return;
        }
      }
      // Save document locally if backend is not ready
    } catch {
      // Save document locally if backend is not ready
    }

    // Save locally
    const fileAsBase64 = await fileToBase64(file);
    setComplianceDocs((prev) =>
      prev.map((doc) =>
        doc.id === docId
          ? {
              ...doc,
              uploadedAt,
              fileName: file.name,
              mimeType: file.type,
              sizeBytes: file.size,
              fileData: fileAsBase64,
              verified: false,
              score,
            }
          : doc,
      ),
    );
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
                    (booking) =>
                      booking.status === "pending",
                  ).length,
                },
                {
                  label: "Confirmed Bookings",
                  value: bookings.filter(
                    (booking) =>
                      booking.status === "confirmed",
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
              reputationScore={reputationScore}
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
                venues={storedVenues}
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
                venues={storedVenues}
                onCancelBooking={cancelBooking}
              />
            </div>
          )}

          {/** Reputation and history section */}
          {activeSection === "history" && (
            <HirerReputationView
              bookings={bookings.toReversed()}
              onCancelBooking={cancelBooking}
              venues={storedVenues}
              reputationScore={reputationScore}
              vendorComments={vendorReviews}
            />
          )}
        </div>
      </main>
    </div>
  );
}

// Properties of profile section component
interface ProfileSectionProps {
  onSave: (name: string) => void;
  complianceDocs: ComplianceDoc[];
  reputationScore: number;
  onUploadComplianceDoc: (docId: number, file: File) => void;
}

// Component for profile section
function ProfileSection({
  onSave,
  complianceDocs,
  reputationScore,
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
    async function loadProfile() {
      const token = localStorage.getItem("vv_token");

      if (token) {
        try {
          const res = await fetch("/api/users/me", {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const user = await res.json();
            // Map user fields — handle snake_case or camelCase
            setFirstName(String(user.firstName ?? user.first_name ?? ""));
            setLastName(String(user.lastName ?? user.last_name ?? ""));
            setPhone(String(user.phone ?? ""));
            setBio(String(user.bio ?? ""));
            setEmail(String(user.email ?? ""));
            setAvatar((user.avatarUrl ?? user.avatar_url ?? null) as string | null);
            setJoinedDate(String(user.createdAt ?? user.created_at ?? ""));
            return;
          }
        } catch {
          // Local fallback
        }
      }

      // Load locally
      const stored = localStorage.getItem(storageKeys.currentUser);
      if (!stored) return;
      const current = JSON.parse(stored);
      const users = JSON.parse(localStorage.getItem(storageKeys.users) || "[]");
      const user = users.find(
        (u: { email: string }) => u.email === current.email,
      );
      if (user) {
        setFirstName(user.firstName || "");
        setLastName(user.lastName || "");
        setPhone(user.phone || "");
        setBio(user.bio || "");
        setEmail(user.email || "");
        setAvatar(user.avatarUrl || null);
        setJoinedDate(user.createdAt || current.createdAt || "");
      }
    }

    loadProfile();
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

    const token = localStorage.getItem("vv_token");

    if (token) {
      try {
        const res = await fetch("/api/users/me", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            phone: phone.trim(),
            bio: bio.trim(),
          }),
        });
        if (res.ok) {
          setSuccess("Profile updated successfully.");
          onSave(firstName.trim());
          // Sync local
          const current = JSON.parse(localStorage.getItem(storageKeys.currentUser) || "{}");
          localStorage.setItem(storageKeys.currentUser, JSON.stringify({ ...current, firstName: firstName.trim(), lastName: lastName.trim() }));
          return;
        }
      } catch {
        // API not available, fall back to localStorage below
      }
    }

    // Save locally
    const users = JSON.parse(localStorage.getItem(storageKeys.users) || "[]");
    const updated = users.map((u: { email: string }) =>
      u.email === email ? { ...u, firstName: firstName.trim(), lastName: lastName.trim(), phone, bio, avatarUrl: avatar } : u,
    );
    localStorage.setItem(storageKeys.users, JSON.stringify(updated));

    const current = JSON.parse(localStorage.getItem(storageKeys.currentUser) || "{}");
    localStorage.setItem(
      storageKeys.currentUser,
      JSON.stringify({ ...current, firstName: firstName.trim(), lastName: lastName.trim(), avatarUrl: avatar }),
    );

    setSuccess("Profile updated successfully.");
    onSave(firstName.trim());
  };

  // Mask email so that it is only partially shown
  const maskedEmail = email
    ? email.replace(/^(.{3})([^@]*)(@.+)$/, (_, a, _b, c) => `${a}******${c}`)
    : "";

  // First letter of first name for avatar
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
              ? new Date(joinedDate).toLocaleDateString("en-AU", { year: "numeric", month: "short" })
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
          <span className="font-semibold">{reputationScore}%</span>
        </div>

        {/** Render compliance docs list */}
        <div className="flex flex-col gap-4">
          {complianceDocs.map((doc) => (
            <div
              key={doc.id}
              className="rounded-lg border border-gray-200 p-4 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-4">
                {/** Doc info */}
                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    {doc.mimeType}
                  </p>
                  <p className="text-xs text-gray-500">{doc.documentType}</p>
                </div>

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
                      onUploadComplianceDoc(doc.id, file);
                      e.currentTarget.value = "";
                    }}
                  />
                </label>
              </div>

              {/** Show uploaded doc file and date or placeholder */}
              <div className="text-xs text-gray-500">
                {doc.uploadedAt ? (
                  <>
                    Uploaded: {new Date(doc.uploadedAt).toLocaleDateString()}
                    {doc.fileName ? ` • ${doc.fileName}` : ""}
                  </>
                ) : (
                  "No file uploaded yet."
                )}
              </div>

              {/** Calculated score of doc based on file size (and theoretically content) */}
              <div className="text-xs text-gray-500">
                Score:{" "}
                <span className="font-medium text-gray-700">{doc.score}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Venue list section properties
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
    price: number,
  ) => void;
}

// Venue list section component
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
