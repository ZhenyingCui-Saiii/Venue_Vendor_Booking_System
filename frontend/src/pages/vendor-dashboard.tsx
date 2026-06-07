import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { storageKeys, readStorage } from "@/lib/storage";
import {
  ComplianceDoc,
  VendorComment,
  BlockedTimeslot,
  User,
  Venue,
  REQUIRED_COMPLIANCE_DOCUMENTS,
  REQUIRED_COMPLIANCE_DOCUMENT_TYPES,
} from "@/lib/common-datatypes";
import { userApi } from "@/lib/api/user-api";
import { venueApi } from "@/lib/api/venue-api";
import {
  ApiVendorBooking,
  ApplicantResponse,
  bookingApi,
} from "@/lib/api/booking-api";
import {
  CombinedHirerTalliesResponse,
  HirerActivityResponse,
  vendorReportApi,
  VendorReportSummaryResponse,
  VenueHirerTalliesResponse,
  VenueUtilizationResponse,
} from "@/lib/api/vendor-report-api";
import VenueUtilisationChart, {
  UtilizationDataPoint,
  UtilizationFilter,
} from "@/components/charts/VenueUtilisationChart";
import { blockedTimeslotApi } from "@/lib/api/blocked-timeslot-api";
import VenueBookingBarChart from "@/components/charts/VenueBookingBarChart";
import HirerTallyChart from "@/components/charts/HirerTallyChart";
import ActiveHirersChart from "@/components/charts/ActiveHirersChart";
import { authApi } from "@/lib/api/auth-api";

const navItems = [
  { key: "overview", label: "Overview" },
  { key: "profile", label: "Edit Profile" },
  { key: "applicants", label: "Applicants" },
  { key: "history", label: "Hire History" },
  { key: "comments", label: "Comments & Notes" },
  { key: "approvals", label: "Booking Approvals" },
];

type UtilizationChartData = Record<UtilizationFilter, UtilizationDataPoint[]>;

const EMPTY_UTILIZATION: UtilizationChartData = {
  week: [],
  month: [],
  all: [],
};

function formatUtilizationPeriod(range: UtilizationFilter, period: string) {
  if (range === "week") {
    return new Date(`${period}T00:00:00`).toLocaleDateString("en-AU", {
      weekday: "short",
    });
  } else if (range === "month") {
    return new Date(`${period}T00:00:00`).toLocaleDateString("en-AU", {
      day: "2-digit",
      month: "short",
    });
  } else {
    return new Date(`${period}-01T00:00:00`).toLocaleDateString("en-AU", {
      month: "short",
      year: "2-digit",
    });
  }
}

function toUtilizationChartPoints(
  range: UtilizationFilter,
  response: VenueUtilizationResponse,
): UtilizationDataPoint[] {
  const totalsByPeriod = new Map<string, number>();

  for (const venue of response) {
    for (const entry of venue.utilization) {
      totalsByPeriod.set(
        entry.period,
        (totalsByPeriod.get(entry.period) ?? 0) + entry.bookedHours,
      );
    }
  }

  return Array.from(totalsByPeriod.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([period, value]) => ({
      label: formatUtilizationPeriod(range, period),
      value,
    }));
}

export default function VendorDashboard() {
  const router = useRouter();

  const [sectionState, setActiveSection] = useState("overview");

  const activeSection =
    (router.query.section as string | undefined) ?? sectionState;

  // States for current user
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentUserLoaded, setCurrentUserLoaded] = useState(false);

  // States for venues
  const [venues, setVenues] = useState<Venue[]>([]);
  const [venuesLoaded, setVenuesLoaded] = useState<boolean>(false);
  const [venuesFetchLoading, setVenuesFetchLoading] = useState(false);

  // States for bookings
  const [bookings, setBookings] = useState<ApiVendorBooking[]>([]);
  const [bookingsLoaded, setBookingsLoaded] = useState<boolean>(false);
  const [bookingsFetchLoading, setBookingsFetchLoading] =
    useState<boolean>(false);
  const pendingBookings = bookings.filter((b) => b.status === "pending");
  const confirmedBookings = bookings.filter((b) => b.status === "confirmed");
  const pastBookings = bookings.filter(
    (b) => b.status === "confirmed" && new Date(b.endAt) < new Date(),
  );
  const bookingsWithComments = bookings.filter((b) => b.vendorComment);

  const [applicantDetailsByBookingId, setApplicantDetailsByBookingId] =
    useState<Record<number, ApplicantResponse>>({});

  // States for blocked timeslots
  const [blockedTimeslots, setBlockedTimeslots] = useState<BlockedTimeslot[]>(
    [],
  );
  const [blockedTimeslotsLoaded, setBlockedTimeslotsLoaded] =
    useState<boolean>(false);
  const [blockedTimeslotsFetchLoading, setBlockedTimeslotsFetchLoading] =
    useState<boolean>(false);

  // States for reports
  const [summary, setSummary] = useState<VendorReportSummaryResponse | null>(
    null,
  );
  const [summaryLoaded, setSummaryLoaded] = useState<boolean>(false);
  const [summaryFetchLoading, setSummaryFetchLoading] =
    useState<boolean>(false);

  const [combinedTallies, setCombinedTallies] =
    useState<CombinedHirerTalliesResponse>([]);
  const [combinedTalliesLoaded, setCombinedTalliesLoaded] =
    useState<boolean>(false);
  const [combinedTalliesFetchLoading, setCombinedTalliesFetchLoading] =
    useState<boolean>(false);

  const [hirerActivity, setHirerActivity] =
    useState<HirerActivityResponse | null>(null);
  const [hirerActivityLoaded, setHirerActivityLoaded] =
    useState<boolean>(false);
  const [hirerActivityFetchLoading, setHirerActivityFetchLoading] =
    useState<boolean>(false);

  const [venueTallies, setVenueTallies] = useState<VenueHirerTalliesResponse>(
    [],
  );
  const [venueTalliesLoaded, setVenueTalliesLoaded] = useState<boolean>(false);
  const [venueTalliesFetchLoading, setVenueTalliesFetchLoading] =
    useState<boolean>(false);

  const [utilization, setUtilization] =
    useState<UtilizationChartData>(EMPTY_UTILIZATION);
  const [utilizationLoaded, setUtilizationLoaded] = useState<boolean>(false);
  const [utilizationFetchLoading, setUtilizationFetchLoading] =
    useState<boolean>(false);

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [confirmMsg, setConfirmMsg] = useState<{
    text: string;
    ok: boolean;
  } | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<number, string>>({});
  const [sortBy, setSortBy] = useState<"name" | "date" | "reputation">("date");
  const [expandedHistoryId, setExpandedHistoryId] = useState<number | null>(
    null,
  );
  const [blockForm, setBlockForm] = useState({
    venueId: "",
    startAt: "",
    endAt: "",
    reason: "Maintenance",
  });

  type BlockReasonOption = "Maintenance" | "External event" | "Custom";
  
  const [blockReasonOption, setBlockReasonOption] = useState<BlockReasonOption>("Maintenance");

  // User profile states
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [email, setEmail] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [joinedDate, setJoinedDate] = useState("");
  // Editing states
  const [profileMsg, setProfileMsg] = useState<{
    text: string;
    ok: boolean;
  } | null>(null);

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
        const res = await venueApi.getMine();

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

  useEffect(() => {
    if (!blockForm.venueId && venues.length > 0) {
      setBlockForm((form) => ({ ...form, venueId: String(venues[0].id) }));
    }
  }, [venues, blockForm.venueId]);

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

        setCurrentUser(res);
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

  // Get my bookings
  useEffect(() => {
    let ignore = false;

    async function fetchBookings() {
      setBookingsLoaded(false);
      setBookingsFetchLoading(true);

      try {
        const res = await bookingApi.getVendorBookings();

        if (!ignore) setBookings(res);
      } catch {
        alert("Fetching bookings failed");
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

  // Get my blocked timeslots
  useEffect(() => {
    if (!venuesLoaded) return;

    let ignore = false;

    async function fetchBlockedTimeslots() {
      setBlockedTimeslotsLoaded(false);
      setBlockedTimeslotsFetchLoading(true);

      try {
        const res = await Promise.all(
          venues.map((venue) => blockedTimeslotApi.getAll(venue.id)),
        );

        if (!ignore) setBlockedTimeslots(res.flat());
      } catch {
        alert("Fetching blocked timeslots failed");
      } finally {
        if (!ignore) {
          setBlockedTimeslotsLoaded(true);
          setBlockedTimeslotsFetchLoading(false);
        }
      }
    }

    fetchBlockedTimeslots();

    return () => {
      ignore = true;
    };
  }, [venuesLoaded, venues]);

  // Load applicant details for pending bookings when entering applicants section
  useEffect(() => {
    if (activeSection !== "applicants") return;

    pendingBookings.forEach((booking) => {
      void loadApplicantDetails(booking.id);
    });
  }, [activeSection, pendingBookings]);

  // Load applicant details for confirmed bookings when entering approvals section
  useEffect(() => {
    if (activeSection !== "approvals") return;

    confirmedBookings.forEach((booking) => {
      void loadApplicantDetails(booking.id);
    });
  }, [activeSection, confirmedBookings]);

  // Get my summary
  useEffect(() => {
    let ignore = false;

    async function fetchSummary() {
      setSummaryLoaded(false);
      setSummaryFetchLoading(true);

      try {
        const res = await vendorReportApi.summary();

        if (ignore) return;

        setSummary(res);

        // Local fallback
      } catch {
        // Local fallback
      } finally {
        if (!ignore) {
          setSummaryLoaded(true);
          setSummaryFetchLoading(false);
        }
      }
    }

    fetchSummary();

    return () => {
      ignore = true;
    };
  }, []);

  // Get my combined tallies
  useEffect(() => {
    let ignore = false;

    async function fetchCombinedTallies() {
      setCombinedTalliesLoaded(false);
      setCombinedTalliesFetchLoading(true);

      try {
        const res = await vendorReportApi.combinedHirerTallies();

        if (ignore) return;

        setCombinedTallies(res);

        // Local fallback
      } catch {
        // Local fallback
      } finally {
        if (!ignore) {
          setCombinedTalliesLoaded(true);
          setCombinedTalliesFetchLoading(false);
        }
      }
    }

    fetchCombinedTallies();

    return () => {
      ignore = true;
    };
  }, []);

  // Get my hirer activity
  useEffect(() => {
    let ignore = false;

    async function fetchHirerActivity() {
      setHirerActivityLoaded(false);
      setHirerActivityFetchLoading(true);

      try {
        const res = await vendorReportApi.hirerActivity();

        if (ignore) return;

        setHirerActivity(res);

        // Local fallback
      } catch {
        // Local fallback
      } finally {
        if (!ignore) {
          setHirerActivityLoaded(true);
          setHirerActivityFetchLoading(false);
        }
      }
    }

    fetchHirerActivity();

    return () => {
      ignore = true;
    };
  }, []);

  // Get my venue tallies
  useEffect(() => {
    let ignore = false;

    async function fetchVenueTallies() {
      setVenueTalliesLoaded(false);
      setVenueTalliesFetchLoading(true);

      try {
        const res = await vendorReportApi.venueHirerTallies();

        if (ignore) return;

        setVenueTallies(res);

        // Local fallback
      } catch {
        // Local fallback
      } finally {
        if (!ignore) {
          setVenueTalliesLoaded(true);
          setVenueTalliesFetchLoading(false);
        }
      }
    }

    fetchVenueTallies();

    return () => {
      ignore = true;
    };
  }, []);

  // Get my venue utilization
  useEffect(() => {
    let ignore = false;

    async function fetchUtilization() {
      setUtilizationLoaded(false);
      setUtilizationFetchLoading(true);

      try {
        const [weekRes, monthRes, allRes] = await Promise.all([
          vendorReportApi.utilization("week"),
          vendorReportApi.utilization("month"),
          vendorReportApi.utilization("all"),
        ]);

        if (!ignore) {
          setUtilization({
            week: toUtilizationChartPoints("week", weekRes),
            month: toUtilizationChartPoints("month", monthRes),
            all: toUtilizationChartPoints("all", allRes),
          });
        }
      } catch {
        if (!ignore) setUtilization(EMPTY_UTILIZATION);
      } finally {
        if (!ignore) {
          setUtilizationLoaded(true);
          setUtilizationFetchLoading(false);
        }
      }
    }

    fetchUtilization();

    return () => {
      ignore = true;
    };
  }, []);

  // Load details of applicant
  const loadApplicantDetails = async (bookingId: number) => {
    if (applicantDetailsByBookingId[bookingId]) return;

    try {
      const res = await bookingApi.getApplicant(bookingId);

      setApplicantDetailsByBookingId((prev) => ({
        ...prev,
        [bookingId]: res,
      }));
    } catch {
      alert("Fetching applicant details failed");
    }
  };

  // save note for applicant, one note per person only
  const saveNote = async (booking: ApiVendorBooking) => {
    const text = (noteDrafts[booking.id] || "").trim();
    if (!text) return;

    try {
      const res = await bookingApi.addVendorComment(booking.id, { text });

      setBookings((prev) =>
        prev.map((b) =>
          b.id === booking.id ? { ...b, vendorComment: res } : b,
        ),
      );
    } catch {
      alert("Saving comment failed");
    } finally {
      setNoteDrafts((d) => ({ ...d, [booking.id]: "" }));
    }
  };

  const confirmBooking = async (bookingId: number) => {
    try {
      const res = await bookingApi.confirm(bookingId);

      setBookings((prev) =>
        prev.map((booking) => (booking.id === bookingId ? res : booking)),
      );
    } catch {
      alert("Confirming booking failed");
    }
  };

  const declineBooking = async (bookingId: number) => {
    try {
      const res = await bookingApi.decline(bookingId);

      setBookings((prev) =>
        prev.map((booking) => (booking.id === bookingId ? res : booking)),
      );
    } catch {
      alert("Declining booking failed");
    }
  };

  const addBlockedTimeslot = async () => {
    const venueId = Number(blockForm.venueId);

    if (!venueId || !blockForm.startAt || !blockForm.endAt) return;

    try {
      const res = await blockedTimeslotApi.create(venueId, {
        startAt: blockForm.startAt,
        endAt: blockForm.endAt,
        reason: blockForm.reason.trim() || undefined,
      });

      setBlockedTimeslots((prev) => [...prev, res]);
      setBlockForm((form) => ({
        ...form,
        startAt: "",
        endAt: "",
        reason: "",
      }));
    } catch {
      alert("Adding blocked timeslot failed");
      return;
    }
  };

  const removeBlockedTimeslot = async (venueId: number, id: number) => {
    try {
      const res = await blockedTimeslotApi.remove(venueId, id);

      setBlockedTimeslots((prev) =>
        prev.filter((timeslot) => timeslot.id !== id),
      );
    } catch {
      alert("Removing blocked timeslot failed");
    }
  };

  const saveProfile = async () => {
    if (!firstName.trim()) {
      setProfileMsg({ text: "Name cannot be empty.", ok: false });
      return;
    }

    // Check phone
    if (phone && !/^[\d\s+\-().]{7,20}$/.test(phone)) {
      setProfileMsg({
        text: "Phone number contains invalid characters.",
        ok: false,
      });
      return;
    }

    try {
      const res = await userApi.updateMe({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
        bio: bio.trim(),
      });

      setProfileMsg({ text: "Profile updated successfully.", ok: true });

      setCurrentUser(res);
      return;
    } catch {
      alert("Saving profile failed");
    }
  };

  // read image file
  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result as string);
    reader.readAsDataURL(file);
  };

  // reputation
  const sortedPendingBookings = [...pendingBookings].sort((a, b) => {
    if (sortBy === "name") {
      const aName = `${a.hirer.firstName} ${a.hirer.lastName}`;
      const bName = `${b.hirer.firstName} ${b.hirer.lastName}`;
      return aName.localeCompare(bName);
    }
    if (sortBy === "reputation") {
      const aScore = a.applicantSummary?.averageHirerRating ?? 0;
      const bScore = b.applicantSummary?.averageHirerRating ?? 0;
      return bScore - aScore;
    }
    return a.startAt.localeCompare(b.startAt);
  });

  const handleSignOut = async () => {
    try {
      const res = await authApi.signOut();
      router.push("/sign-in");
    } catch {
      alert("Signing out failed. Try again.");
    }
  };

  if (!currentUserLoaded || !venuesLoaded || !bookingsLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-sm text-gray-400">Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      <aside className="w-60 bg-white border-r border-gray-100 flex flex-col py-8 px-4 flex-shrink-0">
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

        <nav className="flex flex-col gap-1 flex-1">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => {
                setActiveSection(item.key);
                setSelectedId(null);
                setConfirmMsg(null);
              }}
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

        <button
          onClick={handleSignOut}
          className="text-left px-4 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors mt-4"
        >
          Sign Out
        </button>
      </aside>

      <main className="flex-1 px-10 py-8 overflow-y-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome,{" "}
            <span className="text-blue-600">{`${currentUser?.firstName} ${currentUser?.lastName}`}</span>
            !
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Manage your venues, applicants, and bookings here.
          </p>
        </div>

        {confirmMsg && (
          <div
            className={`mb-4 px-5 py-3 rounded-lg text-sm font-medium border ${confirmMsg.ok ? "bg-green-50 text-green-700 border-green-200" : "bg-red-50 text-red-500 border-red-200"}`}
          >
            {confirmMsg.text}
          </div>
        )}

        <div key={activeSection} className="section-enter">
          {activeSection === "overview" && (
            <div className="grid grid-cols-3 gap-4">
              {[
                {
                  label: "Pending Applicants",
                  value: summary?.totals.pending ?? pendingBookings.length,
                },
                {
                  label: "Confirmed Bookings",
                  value: summary?.totals.confirmed ?? confirmedBookings.length,
                },
                {
                  label: "Total Applications",
                  value: summary?.totals.applications ?? bookings.length,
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
              <div className="col-span-3 bg-white rounded-xl border border-gray-100 p-6">
                <h2 className="text-sm font-semibold text-gray-700 mb-3">
                  Quick Links
                </h2>
                <div className="flex gap-3 flex-wrap">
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
              <VenueBookingBarChart
                venues={venueTallies.map((venue) => ({
                  name: venue.venueName,
                  count: venue.hirers.reduce(
                    (sum, h) => sum + h.applicationCount,
                    0,
                  ),
                }))}
              />

              <HirerTallyChart
                hirers={combinedTallies.map((h) => ({
                  name: h.name,
                  total: h.applicationCount,
                  successful: h.confirmedCount,
                }))}
              />

              <ActiveHirersChart
                hirers={(hirerActivity?.mostActive ?? []).map((h) => ({
                  name: h.name,
                  count: h.applicationCount,
                }))}
              />

              <VenueUtilisationChart data={utilization} />
            </div>
          )}

          {activeSection === "applicants" && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs text-gray-400">Sort by:</span>
                {(["date", "name", "reputation"] as const).map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setSortBy(opt)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${sortBy === opt ? "bg-blue-600 text-white border-blue-600" : "text-gray-500 border-gray-200 hover:border-blue-400 hover:text-blue-600"}`}
                  >
                    {opt === "reputation"
                      ? "Reputation"
                      : opt.charAt(0).toUpperCase() + opt.slice(1)}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4">
                {sortedPendingBookings.map(async (booking) => {
                  const details = applicantDetailsByBookingId[booking.id];

                  const applicantDocs =
                    details?.complianceDocumentsMetadata ?? [];

                  const savedComment = booking.vendorComment;

                  const reputationScore = details?.averageHirerRating ?? 0;
                  return (
                    <div
                      key={booking.id}
                      className="bg-white rounded-xl border border-gray-100 p-5 transition-all hover:scale-[1.02] hover:shadow-md"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <p className="text-sm font-bold text-gray-900">
                              {`${booking.hirer.firstName} ${booking.hirer.lastName}`}
                            </p>
                            {reputationScore > 0 && (
                              <span className="text-[10px] font-medium text-blue-500 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">
                                ★ {reputationScore} hire
                                {reputationScore > 1 ? "s" : ""}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-400 mb-3">
                            {booking.hirer.email}
                          </p>
                          <p className="text-xs text-gray-600">
                            <span className="font-medium text-gray-700">
                              Venue:
                            </span>{" "}
                            {booking.venue.name}
                          </p>
                          <p className="text-xs text-gray-600">
                            <span className="font-medium text-gray-700">
                              Start date:
                            </span>{" "}
                            {booking.startAt}
                            <span className="font-medium text-gray-700">
                              End date:
                            </span>{" "}
                            {booking.endAt}
                          </p>

                          {applicantDocs.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {applicantDocs.map((doc) => (
                                <span
                                  key={doc.id}
                                  className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border ${doc.uploadedAt ? "bg-green-50 text-green-600 border-green-200" : "bg-yellow-50 text-yellow-600 border-yellow-200"}`}
                                >
                                  {doc.documentType} ·{" "}
                                  {doc.uploadedAt ? "Uploaded" : "Pending"}
                                </span>
                              ))}
                            </div>
                          )}

                          {savedComment && (
                            <div className="mt-2 px-2 py-1.5 bg-gray-50 rounded-lg border border-gray-100">
                              <p className="text-[10px] text-gray-400 mb-0.5">
                                Note · {savedComment.createdAt}
                              </p>
                              <p className="text-xs text-gray-600">
                                {savedComment.text}
                              </p>
                            </div>
                          )}
                        </div>
                        <div className="flex-shrink-0">
                          <img
                            src={booking.venue.imageUrl}
                            alt={booking.venue.name}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                        </div>
                      </div>

                      <div className="mt-3">
                        <textarea
                          value={noteDrafts[booking.id] || ""}
                          onChange={(e) =>
                            setNoteDrafts((d) => ({
                              ...d,
                              [booking.id]: e.target.value,
                            }))
                          }
                          placeholder="Add a note for this applicant..."
                          rows={2}
                          className="w-full text-xs text-gray-600 border border-gray-200 rounded-lg px-3 py-2 resize-none focus:outline-none focus:border-blue-400 placeholder-gray-300"
                        />
                      </div>

                      <div className="flex gap-2 mt-2 flex-wrap">
                        <button
                          onClick={() => confirmBooking(booking.id)}
                          disabled={booking.status === "confirmed"}
                          className="border border-blue-600 text-blue-600 font-semibold px-4 py-1 rounded-full text-xs hover:bg-blue-600 hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          Confirm booking
                        </button>
                        <button
                          onClick={() => declineBooking(booking.id)}
                          disabled={booking.status === "declined"}
                          className="border border-red-400 text-red-400 font-semibold px-4 py-1 rounded-full text-xs hover:bg-red-400 hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          Decline booking
                        </button>
                        {booking.status === "confirmed" && (
                          <span className="text-[10px] font-semibold text-green-600 bg-green-50 border border-green-200 px-3 py-1 rounded-full">
                            Booking Confirmed
                          </span>
                        )}
                        <button
                          onClick={() => saveNote(booking)}
                          disabled={!(noteDrafts[booking.id] || "").trim()}
                          className="border border-gray-300 text-gray-500 font-semibold px-4 py-1 rounded-full text-xs hover:bg-gray-100 transition disabled:opacity-30 disabled:cursor-not-allowed ml-auto"
                        >
                          Save Note
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeSection === "history" && (
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <h2 className="text-sm font-semibold text-gray-800">
                  Historical Hire List
                </h2>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-xs text-gray-400">
                  <tr>
                    <th className="text-left px-6 py-3">Hirer</th>
                    <th className="text-left px-6 py-3">Venue</th>
                    <th className="text-left px-6 py-3">From</th>
                    <th className="text-left px-6 py-3">To</th>
                    <th className="text-left px-6 py-3">Total</th>
                    <th className="px-6 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {pastBookings.map((booking) => {
                    const isOpen = expandedHistoryId === booking.id;
                    return (
                      <>
                        <tr
                          key={booking.id}
                          onClick={() => {
                            setExpandedHistoryId(isOpen ? null : booking.id);
                            if (!isOpen) void loadApplicantDetails(booking.id);
                          }}
                          className={`cursor-pointer transition-colors border-t border-gray-50 ${isOpen ? "bg-blue-50" : "hover:bg-gray-50"}`}
                        >
                          <td className="px-6 py-3 font-medium text-gray-800">
                            {`${booking.hirer.firstName} ${booking.hirer.lastName}`}
                          </td>
                          <td className="px-6 py-3 text-gray-500">
                            {booking.venue.name}
                          </td>
                          <td className="px-6 py-3 text-gray-500">
                            {booking.startAt}
                          </td>
                          <td className="px-6 py-3 text-gray-500">
                            {booking.endAt}
                          </td>
                          <td className="px-6 py-3 font-medium text-blue-600">
                            ${booking.totalPrice}
                          </td>
                          <td className="px-6 py-3 text-right">
                            <span className="text-xs text-gray-400 select-none">
                              {isOpen ? "▲" : "▼"}
                            </span>
                          </td>
                        </tr>

                        {isOpen &&
                          (async () => {
                            const hirerDetails =
                              applicantDetailsByBookingId[booking.id];

                            const hirerDocs =
                              hirerDetails?.complianceDocumentsMetadata ?? [];

                            return (
                              <tr
                                key={`detail-${booking.id}`}
                                className="bg-gray-50 border-t border-gray-100"
                              >
                                <td colSpan={6} className="px-6 py-4">
                                  <div className="grid grid-cols-4 gap-6">
                                    <div>
                                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">
                                        Hirer
                                      </p>
                                      <p className="text-sm font-semibold text-gray-800 mb-0.5">
                                        {`${booking.hirer.firstName} ${booking.hirer.lastName}`}
                                      </p>
                                      {booking.hirer.email && (
                                        <p className="text-xs text-gray-500">
                                          {booking.hirer.email}
                                        </p>
                                      )}
                                      {booking.hirer.phone && (
                                        <p className="text-xs text-gray-500">
                                          {booking.hirer.phone}
                                        </p>
                                      )}
                                    </div>

                                    <div>
                                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">
                                        Venue
                                      </p>
                                      <div className="flex gap-3 items-start">
                                        <img
                                          src={booking.venue.imageUrl}
                                          alt={booking.venue.name}
                                          className="w-14 h-14 object-cover rounded-lg flex-shrink-0"
                                        />
                                        <div>
                                          <p className="text-sm font-semibold text-gray-800 mb-0.5">
                                            {booking.venue.name}
                                          </p>
                                          <p className="text-xs text-gray-500">
                                            {booking.venue.address}
                                          </p>
                                        </div>
                                      </div>
                                    </div>

                                    <div>
                                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">
                                        Booking
                                      </p>
                                      <div className="space-y-0.5">
                                        <p className="text-xs text-gray-600">
                                          <span className="font-medium text-gray-700">
                                            Total:
                                          </span>{" "}
                                          <span className="text-blue-600 font-semibold">
                                            {booking.totalPrice} AUD
                                          </span>
                                        </p>
                                        {booking.eventName && (
                                          <p className="text-xs text-gray-600">
                                            <span className="font-medium text-gray-700">
                                              Event:
                                            </span>{" "}
                                            {booking.eventName}
                                          </p>
                                        )}
                                        {booking.numGuests && (
                                          <p className="text-xs text-gray-600">
                                            <span className="font-medium text-gray-700">
                                              Guests:
                                            </span>{" "}
                                            {booking.numGuests}
                                          </p>
                                        )}
                                      </div>
                                    </div>

                                    <div>
                                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">
                                        Documents
                                      </p>
                                      {hirerDocs.length === 0 ? (
                                        <p className="text-xs text-gray-400">
                                          No documents submitted.
                                        </p>
                                      ) : (
                                        <div className="flex flex-col gap-1.5">
                                          {hirerDocs.map((d) => (
                                            <span
                                              key={d.id}
                                              className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border w-fit ${d.uploadedAt ? "bg-green-50 text-green-600 border-green-200" : "bg-yellow-50 text-yellow-600 border-yellow-200"}`}
                                            >
                                              {d.documentType} ·{" "}
                                              {d.uploadedAt
                                                ? "Uploaded"
                                                : "Pending"}
                                            </span>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            );
                          })()}
                      </>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {activeSection === "comments" && (
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <h2 className="text-sm font-semibold text-gray-800">
                  Comments & Notes
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Notes you've saved for applicants. Edit them from the
                  Applicants section.
                </p>
              </div>
              {bookingsWithComments.length === 0 ? (
                <div className="px-6 py-10 text-center text-xs text-gray-400">
                  No notes yet. Add one from an applicant card.
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-xs text-gray-400">
                    <tr>
                      <th className="text-left px-6 py-3">Applicant</th>
                      <th className="text-left px-6 py-3">Note</th>
                      <th className="text-left px-6 py-3">Saved On</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {bookingsWithComments.map((booking) => (
                      <tr
                        key={booking.vendorComment!.id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-6 py-3 font-medium text-gray-800 whitespace-nowrap">
                          {booking.id}
                        </td>
                        <td className="px-6 py-3 text-gray-600">
                          {booking.vendorComment!.text}
                        </td>
                        <td className="px-6 py-3 text-gray-400 whitespace-nowrap">
                          {booking.vendorComment!.createdAt}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeSection === "approvals" && (
            <div className="flex flex-col gap-6">
              <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h2 className="text-sm font-semibold text-gray-800">
                    Confirmed Bookings
                  </h2>
                </div>
                {confirmedBookings.length === 0 ? (
                  <div className="px-6 py-8 text-center text-xs text-gray-400">
                    No confirmed bookings yet. Confirm from the Applicants
                    section.
                  </div>
                ) : (
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-xs text-gray-400">
                      <tr>
                        <th className="text-left px-6 py-3">Hirer</th>
                        <th className="text-left px-6 py-3">Email</th>
                        <th className="text-left px-6 py-3">Venue</th>
                        <th className="text-left px-6 py-3">Date</th>
                        <th className="text-left px-6 py-3">Documents</th>
                        <th className="text-left px-6 py-3">Note</th>
                        <th className="text-left px-6 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {confirmedBookings.map(async (booking) => {
                        const hirerDocs =
                          applicantDetailsByBookingId[booking.id]
                            ?.complianceDocumentsMetadata ?? [];

                        const hirerNote = booking.hirerNote;

                        return (
                          <tr
                            key={booking.id}
                            className="hover:bg-gray-50 transition-colors"
                          >
                            <td className="px-6 py-3 font-medium text-gray-800 whitespace-nowrap">
                              {`${booking.hirer.firstName} ${booking.hirer.lastName}`}
                            </td>
                            <td className="px-6 py-3 text-gray-500 whitespace-nowrap">
                              {booking.hirer.email}
                            </td>
                            <td className="px-6 py-3 text-gray-500 whitespace-nowrap">
                              {booking.venue.name}
                            </td>
                            <td className="px-6 py-3 text-gray-500 whitespace-nowrap">
                              {booking.updatedAt}
                            </td>
                            <td className="px-6 py-3">
                              {hirerDocs.length === 0 ? (
                                <span className="text-xs text-gray-300">—</span>
                              ) : (
                                <div className="flex flex-col gap-1">
                                  {hirerDocs.map((d) => (
                                    <span
                                      key={d.id}
                                      className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border w-fit ${d.uploadedAt ? "bg-green-50 text-green-600 border-green-200" : "bg-yellow-50 text-yellow-600 border-yellow-200"}`}
                                    >
                                      {d.documentType} ·{" "}
                                      {d.uploadedAt ? "Uploaded" : "Pending"}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-3 text-xs text-gray-500 max-w-[160px]">
                              {hirerNote ? (
                                <span className="line-clamp-2">
                                  {hirerNote}
                                </span>
                              ) : (
                                <span className="text-gray-300">—</span>
                              )}
                            </td>
                            <td className="px-6 py-3">
                              <span className="text-xs font-semibold bg-green-50 text-green-600 border border-green-200 px-3 py-1 rounded-full whitespace-nowrap">
                                Confirmed
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="bg-white rounded-xl border border-gray-100 p-6">
                <h2 className="text-sm font-semibold text-gray-800 mb-4">
                  Block Venue Availability
                </h2>
                <div className="flex gap-3 items-end flex-wrap mb-5">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">
                      Venue ID
                    </label>
                    <select
                      value={blockForm.venueId}
                      onChange={(e) =>
                        setBlockForm((f) => ({ ...f, venueId: e.target.value }))
                      }
                      className="border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-blue-400"
                    >
                      {venues.map((venue) => (
                        <option key={venue.id} value={venue.id}>
                          {venue.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">
                      From
                    </label>
                    <input
                      type="datetime-local"
                      value={blockForm.startAt}
                      onChange={(e) =>
                        setBlockForm((f) => ({ ...f, startAt: e.target.value }))
                      }
                      className="border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">
                      To
                    </label>
                    <input
                      type="date"
                      value={blockForm.endAt}
                      onChange={(e) =>
                        setBlockForm((f) => ({ ...f, endAt: e.target.value }))
                      }
                      className="border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">
                      Reason
                    </label>
                    <select
                      value={blockReasonOption}
                      onChange={(e) => {
                        const value = e.target.value as BlockReasonOption;

                        setBlockReasonOption(value);

                        setBlockForm((form) => ({ 
                          ...form, 
                          reason: value === "Custom" ? "" : value,
                        }));
                      }}
                      className="border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-blue-400"
                    >
                      <option value="Maintenance">Maintenance</option>
                      <option value="External event">External event</option>
                      <option value="Custom">Custom</option>
                    </select>

                    {blockReasonOption === "Custom" && (
                      <input
                        type="text"
                        value={blockForm.reason}
                        onChange={(e) =>
                          setBlockForm((form) => ({
                            ...form,
                            reason: e.target.value,
                          }))
                        }
                        placeholder="Enter custom reason"
                        className="mt-2 border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-blue-400 w-full"
                      />
                    )}
                  </div>
                </div>
                <div>
                  <button
                    onClick={addBlockedTimeslot}
                    className="border border-blue-600 text-blue-600 font-semibold px-4 py-2 rounded-full text-xs hover:bg-blue-600 hover:text-white transition"
                  >
                    Block Dates
                  </button>
                </div>
                {blockedTimeslots.length === 0 ? (
                  <p className="text-xs text-gray-400">No blocked periods.</p>
                ) : (
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-xs text-gray-400">
                      <tr>
                        <th className="text-left px-4 py-2">Venue</th>
                        <th className="text-left px-4 py-2">From</th>
                        <th className="text-left px-4 py-2">To</th>
                        <th className="px-4 py-2" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {blockedTimeslots.map((timeslot) => (
                        <tr
                          key={timeslot.id}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-4 py-2 text-gray-700">
                            {timeslot.venueId}
                          </td>
                          <td className="px-4 py-2 text-gray-500">
                            {timeslot.startAt}
                          </td>
                          <td className="px-4 py-2 text-gray-500">
                            {timeslot.endAt}
                          </td>
                          <td className="px-4 py-2 text-right">
                            <button
                              onClick={() =>
                                removeBlockedTimeslot(
                                  timeslot.venueId,
                                  timeslot.id,
                                )
                              }
                              className="text-xs text-red-400 hover:text-red-600 transition"
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {activeSection === "profile" &&
            (() => {
              const maskedEmail = email
                ? email.replace(
                    /^(.{3})([^@]*)(@.+)$/,
                    (
                      _match: string,
                      prefix: string,
                      _hidden: string,
                      suffix: string,
                    ) => `${prefix}******${suffix}`,
                  )
                : "";
              const initials = firstName
                .trim()
                .split(" ")
                .map((w: string) => w[0])
                .join("")
                .toUpperCase()
                .slice(0, 2);
              return (
                <div className="flex gap-6 items-start">
                  <div className="bg-white rounded-xl border border-gray-100 p-6 flex flex-col items-center gap-4 w-52 flex-shrink-0">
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

                    <label className="cursor-pointer text-xs font-medium text-blue-600 border border-blue-200 rounded-full px-4 py-1.5 hover:bg-blue-600 hover:text-white transition-colors">
                      Upload Photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatarUpload}
                      />
                    </label>

                    {avatar && (
                      <button
                        type="button"
                        onClick={() => setAvatar("")}
                        className="text-xs text-gray-400 hover:text-red-500 transition-colors"
                      >
                        Remove photo
                      </button>
                    )}

                    <div className="mt-2 w-full text-center">
                      <p className="text-xs text-gray-400 mb-1">Account type</p>
                      <span className="text-xs font-semibold text-green-600 bg-green-50 border border-green-100 rounded-full px-3 py-1">
                        Vendor
                      </span>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-gray-100 p-8 flex-1 max-w-lg">
                    <h2 className="text-base font-semibold text-gray-800 mb-6">
                      Edit Profile
                    </h2>
                    {profileMsg && (
                      <div
                        className={`mb-4 px-4 py-2.5 rounded-lg text-sm font-medium border ${profileMsg.ok ? "bg-green-50 text-green-700 border-green-200" : "bg-red-50 text-red-500 border-red-200"}`}
                      >
                        {profileMsg.text}
                      </div>
                    )}
                    <div className="flex flex-col gap-5">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Name
                        </label>
                        <input
                          type="text"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Phone
                        </label>
                        <input
                          type="text"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="04XXXXXXXX"
                          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Bio <span className="text-gray-300">(optional)</span>
                        </label>
                        <textarea
                          value={bio}
                          onChange={(e) => setBio(e.target.value)}
                          placeholder="Tell hirers a bit about your venues..."
                          rows={3}
                          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-blue-500 resize-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Email{" "}
                          <span className="text-gray-300">
                            (cannot be changed)
                          </span>
                        </label>
                        <input
                          type="text"
                          value={maskedEmail}
                          disabled
                          className="w-full border border-gray-100 rounded-lg px-4 py-2.5 text-sm text-gray-400 bg-gray-50 cursor-not-allowed"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Password{" "}
                          <span className="text-gray-300">
                            (cannot be changed)
                          </span>
                        </label>
                        <input
                          type="password"
                          value="placeholder"
                          disabled
                          className="w-full border border-gray-100 rounded-lg px-4 py-2.5 text-sm text-gray-400 bg-gray-50 cursor-not-allowed"
                        />
                      </div>

                      <button
                        onClick={saveProfile}
                        className="bg-blue-600 text-white text-sm font-semibold px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors w-fit shadow-sm"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
        </div>
      </main>
    </div>
  );
}
