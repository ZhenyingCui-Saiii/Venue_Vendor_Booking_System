import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { storageKeys, readStorage, writeStorage } from "@/lib/storage";
import { useLocalStorageState } from "@/lib/custom-hooks";
import {
  Application,
  HireRecord,
  ComplianceDoc,
  VendorComment,
  BlockedDate,
} from "@/lib/common-datatypes";

const navItems = [
  { key: "overview", label: "Overview" },
  { key: "profile", label: "Edit Profile" },
  { key: "applicants", label: "Applicants" },
  { key: "history", label: "Hire History" },
  { key: "documents", label: "Documents" },
  { key: "comments", label: "Comments & Notes" },
  { key: "approvals", label: "Booking Approvals" },
];

const venueImageMap: Record<string, string> = {
  "Wedding Venue North": "/images/ibrahim-boran-m8YjB0noWiY-unsplash.jpg",
  "Concert Venue South": "/images/seth-reese-lA2qXhn4L2A-unsplash.jpg",
  "Conference Venue West": "/images/evangeline-shaw-nwLTVwb7DbU-unsplash.jpg",
};

const venueLocationMap: Record<string, string> = {
  "Wedding Venue North": "57 Flemington Rd, North Melbourne VIC 3051",
  "Concert Venue South": "315 Clarendon St, South Melbourne VIC 3205",
  "Conference Venue West": "432 Church St, Richmond VIC 3121",
};

const seedApplications: Application[] = [
  {
    id: 1,
    name: "Alice Wang",
    email: "alice@example.com",
    venue: "Wedding Venue North",
    date: "2026-05-10",
    status: "pending",
  },
  {
    id: 2,
    name: "Bob Chen",
    email: "bob@example.com",
    venue: "Concert Venue South",
    date: "2026-05-14",
    status: "approved",
  },
  {
    id: 3,
    name: "Carol Smith",
    email: "carol@example.com",
    venue: "Conference Venue West",
    date: "2026-05-18",
    status: "pending",
  },
  {
    id: 4,
    name: "David Lee",
    email: "david@example.com",
    venue: "Wedding Venue North",
    date: "2026-05-22",
    status: "rejected",
  },
];

const seedHistory: HireRecord[] = [
  {
    id: 1,
    hirer: "Alice Wang",
    email: "alice@example.com",
    phone: "0411 000 001",
    venue: "Wedding Venue North",
    from: "2026-02-10",
    to: "2026-02-11",
    total: 2400,
    eventName: "Spring Wedding",
    guestCount: 180,
  },
  {
    id: 2,
    hirer: "Bob Chen",
    email: "bob@example.com",
    phone: "0422 000 002",
    venue: "Concert Venue South",
    from: "2026-03-15",
    to: "2026-03-15",
    total: 1500,
    eventName: "Indie Music Night",
    guestCount: 320,
  },
  {
    id: 3,
    hirer: "Carol Smith",
    email: "carol@example.com",
    phone: "0433 000 003",
    venue: "Conference Venue West",
    from: "2026-04-05",
    to: "2026-04-05",
    total: 500,
    eventName: "Q2 Strategy Meeting",
    guestCount: 15,
  },
  {
    id: 4,
    hirer: "Emma Johnson",
    email: "emma@example.com",
    phone: "0444 000 004",
    venue: "Wedding Venue North",
    from: "2026-03-01",
    to: "2026-03-02",
    total: 2400,
    eventName: "Garden Wedding",
    guestCount: 200,
  },
];

const seedDocuments: ComplianceDoc[] = [
  {
    id: 1,
    hirer: "Alice Wang",
    docName: "Public Liability Insurance",
    type: "Insurance",
    uploadedAt: "2026-04-01",
    verified: true,
    required: false,
    score: 90,
  },
  {
    id: 2,
    hirer: "Alice Wang",
    docName: "Event Permit – City Council",
    type: "Permit",
    uploadedAt: "2026-04-03",
    verified: false,
    required: false,
    score: 80,
  },
  {
    id: 3,
    hirer: "Bob Chen",
    docName: "Public Liability Insurance",
    type: "Insurance",
    uploadedAt: "2026-04-10",
    verified: true,
    required: false,
    score: 100,
  },
  {
    id: 4,
    hirer: "Carol Smith",
    docName: "Catering License",
    type: "License",
    uploadedAt: "2026-04-12",
    verified: false,
    required: false,
    score: 50,
  },
  {
    id: 5,
    hirer: "Carol Smith",
    docName: "Fire Safety Certificate",
    type: "Certificate",
    uploadedAt: "2026-04-13",
    verified: true,
    required: false,
    score: 70,
  },
];

function loadProfile() {
  if (typeof window === "undefined")
    return {
      vendorName: "Vendor",
      name: "",
      phone: "",
      bio: "",
      email: "",
      avatar: "",
    };
  try {
    const p = readStorage<any>(storageKeys.currentUser, null);
    if (!p)
      return {
        vendorName: "Vendor",
        name: "",
        phone: "",
        bio: "",
        email: "",
        avatar: "",
      };
    let phone = p.phone || "";
    let bio = "";
    let avatar = p.avatar || "";
    if (p.email) {
      const users = readStorage<any[]>(storageKeys.users, []);
      const found = users.find((u: { email: string }) => u.email === p.email);
      if (found) {
        if (found.phone) phone = found.phone;
        if (found.bio) bio = found.bio;
        if (found.avatar) avatar = found.avatar;
      }
    }
    return {
      vendorName: p.name || "Vendor",
      name: p.name || "",
      phone,
      bio,
      email: p.email || "",
      avatar,
    };
  } catch {
    return {
      vendorName: "Vendor",
      name: "",
      phone: "",
      bio: "",
      email: "",
      avatar: "",
    };
  }
}

export default function VendorDashboard() {
  const router = useRouter();
  const [sectionState, setActiveSection] = useState("overview");
  const activeSection =
    (router.query.section as string | undefined) ?? sectionState;
  const [vendorName, setVendorName] = useState(() => loadProfile().vendorName);

  const { value: applications, setValue: setApplications } =
    useLocalStorageState<Application[]>(
      storageKeys.applications,
      seedApplications,
    );
  const { value: history } = useLocalStorageState<HireRecord[]>(
    storageKeys.hireHistory,
    seedHistory,
  );
  const { value: documents } = useLocalStorageState<ComplianceDoc[]>(
    storageKeys.documents,
    seedDocuments,
  );
  const { value: comments, setValue: setComments } = useLocalStorageState<
    VendorComment[]
  >(storageKeys.vendorNotes, []);
  const { value: blockedDates, setValue: setBlockedDates } =
    useLocalStorageState<BlockedDate[]>(storageKeys.blockedDates, []);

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
    venue: Object.keys(venueImageMap)[0],
    from: "",
    to: "",
  });

  const [profileName, setProfileName] = useState(() => loadProfile().name);
  const [profilePhone, setProfilePhone] = useState(() => loadProfile().phone);
  const [profileBio, setProfileBio] = useState(() => loadProfile().bio);
  const [profileEmail, setProfileEmail] = useState(() => loadProfile().email);
  const [profileAvatar, setProfileAvatar] = useState(
    () => loadProfile().avatar,
  );
  const [profileMsg, setProfileMsg] = useState<{
    text: string;
    ok: boolean;
  } | null>(null);

  const selected = applications.find((a) => a.id === selectedId) ?? null;

  const updateStatus = (id: number, status: "approved" | "rejected") => {
    const updated = applications.map((a) =>
      a.id === id ? { ...a, status } : a,
    );
    setApplications(updated);
    setConfirmMsg({
      text:
        status === "approved"
          ? `Booking approved for ${updated.find((a) => a.id === id)?.name}.`
          : `Application rejected for ${updated.find((a) => a.id === id)?.name}.`,
      ok: status === "approved",
    });
    setTimeout(() => setConfirmMsg(null), 3000);
  };

  // save note for applicant, one note per person only
  const saveNote = (app: Application) => {
    const text = (noteDrafts[app.id] || "").trim();
    if (!text) return;
    const updated = comments.filter((c) => c.applicantId !== app.id);
    const newComment: VendorComment = {
      id: Date.now(),
      applicantId: app.id,
      applicantName: app.name,
      text,
      createdAt: new Date().toLocaleDateString(),
    };
    const next = [...updated, newComment];
    setComments(next);
    setNoteDrafts((d) => ({ ...d, [app.id]: "" }));
  };

  const confirmBooking = (id: number) => {
    const updated = applications.map((a) =>
      a.id === id ? { ...a, confirmed: true } : a,
    );
    setApplications(updated);
    setConfirmMsg({
      text: `Booking confirmed for ${updated.find((a) => a.id === id)?.name}.`,
      ok: true,
    });
    setTimeout(() => setConfirmMsg(null), 3000);
  };

  const addBlockedDate = () => {
    if (!blockForm.from || !blockForm.to) return;
    const entry: BlockedDate = {
      id: Date.now(),
      venue: blockForm.venue,
      from: blockForm.from,
      to: blockForm.to,
    };
    const next = [...blockedDates, entry];
    setBlockedDates(next);
    setBlockForm((f) => ({ ...f, from: "", to: "" }));
  };

  const removeBlockedDate = (id: number) => {
    setBlockedDates(blockedDates.filter((b) => b.id !== id));
  };

  const saveProfile = () => {
    const name = profileName.trim();
    if (!name) {
      setProfileMsg({ text: "Name cannot be empty.", ok: false });
      setTimeout(() => setProfileMsg(null), 3000);
      return;
    }
    const base = readStorage<any>(storageKeys.currentUser, {});
    writeStorage(storageKeys.currentUser, {
      ...base,
      name,
      phone: profilePhone.trim(),
      bio: profileBio.trim(),
      avatar: profileAvatar,
    });

    if (profileEmail) {
      const users = readStorage<any[]>(storageKeys.users, []);
      writeStorage(
        storageKeys.users,
        users.map((u: { email: string }) =>
          u.email === profileEmail
            ? {
                ...u,
                name,
                phone: profilePhone.trim(),
                bio: profileBio.trim(),
                avatar: profileAvatar,
              }
            : u,
        ),
      );
    }

    setVendorName(name);
    setProfileMsg({ text: "Profile updated successfully.", ok: true });
    setTimeout(() => setProfileMsg(null), 3000);
  };

  // read image file
  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setProfileAvatar(reader.result as string);
    reader.readAsDataURL(file);
  };

  // reputation
  const sortedApplications = [...applications].sort((a, b) => {
    if (sortBy === "name") return a.name.localeCompare(b.name);
    if (sortBy === "reputation") {
      const aScore = history.filter((h) => h.hirer === a.name).length;
      const bScore = history.filter((h) => h.hirer === b.name).length;
      return bScore - aScore;
    }
    return a.date.localeCompare(b.date);
  });

  const handleSignOut = () => {
    localStorage.removeItem(storageKeys.currentUser);
    router.push("/sign-in");
  };

  const pending = applications.filter((a) => a.status === "pending").length;
  const approved = applications.filter((a) => a.status === "approved").length;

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
            Welcome, <span className="text-blue-600">{vendorName}</span>!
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
                { label: "Pending Applicants", value: pending.toString() },
                { label: "Approved Bookings", value: approved.toString() },
                { label: "Total Hires", value: history.length.toString() },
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
                {sortedApplications.map((a) => {
                  const applicantDocs = documents.filter(
                    (d) => d.hirer === a.name,
                  );
                  const savedComment = comments.find(
                    (c) => c.applicantId === a.id,
                  );
                  const reputationScore = history.filter(
                    (h) => h.hirer === a.name,
                  ).length;
                  return (
                    <div
                      key={a.id}
                      className="bg-white rounded-xl border border-gray-100 p-5 transition-all hover:scale-[1.02] hover:shadow-md"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <p className="text-sm font-bold text-gray-900">
                              {a.name}
                            </p>
                            {reputationScore > 0 && (
                              <span className="text-[10px] font-medium text-blue-500 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">
                                ★ {reputationScore} hire
                                {reputationScore > 1 ? "s" : ""}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-400 mb-3">
                            {a.email}
                          </p>
                          <p className="text-xs text-gray-600">
                            <span className="font-medium text-gray-700">
                              Venue:
                            </span>{" "}
                            {a.venue}
                          </p>
                          <p className="text-xs text-gray-600">
                            <span className="font-medium text-gray-700">
                              Date:
                            </span>{" "}
                            {a.date}
                          </p>

                          {applicantDocs.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {applicantDocs.map((d) => (
                                <span
                                  key={d.id}
                                  className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border ${d.verified ? "bg-green-50 text-green-600 border-green-200" : "bg-yellow-50 text-yellow-600 border-yellow-200"}`}
                                >
                                  {d.docName} ·{" "}
                                  {d.verified ? "Verified" : "Pending"}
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
                            src={
                              venueImageMap[a.venue] ||
                              "/images/ibrahim-boran-m8YjB0noWiY-unsplash.jpg"
                            }
                            alt={a.venue}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                        </div>
                      </div>

                      <div className="mt-3">
                        <textarea
                          value={noteDrafts[a.id] || ""}
                          onChange={(e) =>
                            setNoteDrafts((d) => ({
                              ...d,
                              [a.id]: e.target.value,
                            }))
                          }
                          placeholder="Add a note for this applicant..."
                          rows={2}
                          className="w-full text-xs text-gray-600 border border-gray-200 rounded-lg px-3 py-2 resize-none focus:outline-none focus:border-blue-400 placeholder-gray-300"
                        />
                      </div>

                      <div className="flex gap-2 mt-2 flex-wrap">
                        <button
                          onClick={() => updateStatus(a.id, "approved")}
                          disabled={a.status === "approved"}
                          className="border border-blue-600 text-blue-600 font-semibold px-4 py-1 rounded-full text-xs hover:bg-blue-600 hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => updateStatus(a.id, "rejected")}
                          disabled={a.status === "rejected"}
                          className="border border-red-400 text-red-400 font-semibold px-4 py-1 rounded-full text-xs hover:bg-red-400 hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          Reject
                        </button>
                        {a.status === "approved" && !a.confirmed && (
                          <button
                            onClick={() => confirmBooking(a.id)}
                            className="border border-green-500 text-green-600 font-semibold px-4 py-1 rounded-full text-xs hover:bg-green-500 hover:text-white transition"
                          >
                            Confirm Booking
                          </button>
                        )}
                        {a.confirmed && (
                          <span className="text-[10px] font-semibold text-green-600 bg-green-50 border border-green-200 px-3 py-1 rounded-full">
                            Booking Confirmed
                          </span>
                        )}
                        <button
                          onClick={() => saveNote(a)}
                          disabled={!(noteDrafts[a.id] || "").trim()}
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
                  {history.map((h) => {
                    const isOpen = expandedHistoryId === h.id;
                    return (
                      <>
                        <tr
                          key={h.id}
                          onClick={() =>
                            setExpandedHistoryId(isOpen ? null : h.id)
                          }
                          className={`cursor-pointer transition-colors border-t border-gray-50 ${isOpen ? "bg-blue-50" : "hover:bg-gray-50"}`}
                        >
                          <td className="px-6 py-3 font-medium text-gray-800">
                            {h.hirer}
                          </td>
                          <td className="px-6 py-3 text-gray-500">{h.venue}</td>
                          <td className="px-6 py-3 text-gray-500">{h.from}</td>
                          <td className="px-6 py-3 text-gray-500">{h.to}</td>
                          <td className="px-6 py-3 font-medium text-blue-600">
                            ${h.total}
                          </td>
                          <td className="px-6 py-3 text-right">
                            <span className="text-xs text-gray-400 select-none">
                              {isOpen ? "▲" : "▼"}
                            </span>
                          </td>
                        </tr>

                        {isOpen &&
                          (() => {
                            const hirerDocs = documents.filter(
                              (d) => d.hirer === h.hirer,
                            );
                            return (
                              <tr
                                key={`detail-${h.id}`}
                                className="bg-gray-50 border-t border-gray-100"
                              >
                                <td colSpan={6} className="px-6 py-4">
                                  <div className="grid grid-cols-4 gap-6">
                                    <div>
                                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">
                                        Hirer
                                      </p>
                                      <p className="text-sm font-semibold text-gray-800 mb-0.5">
                                        {h.hirer}
                                      </p>
                                      {h.email && (
                                        <p className="text-xs text-gray-500">
                                          {h.email}
                                        </p>
                                      )}
                                      {h.phone && (
                                        <p className="text-xs text-gray-500">
                                          {h.phone}
                                        </p>
                                      )}
                                    </div>

                                    <div>
                                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">
                                        Venue
                                      </p>
                                      <div className="flex gap-3 items-start">
                                        <img
                                          src={
                                            venueImageMap[h.venue] ||
                                            "/images/ibrahim-boran-m8YjB0noWiY-unsplash.jpg"
                                          }
                                          alt={h.venue}
                                          className="w-14 h-14 object-cover rounded-lg flex-shrink-0"
                                        />
                                        <div>
                                          <p className="text-sm font-semibold text-gray-800 mb-0.5">
                                            {h.venue}
                                          </p>
                                          {venueLocationMap[h.venue] && (
                                            <p className="text-xs text-gray-500">
                                              {venueLocationMap[h.venue]}
                                            </p>
                                          )}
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
                                            ${h.total}
                                          </span>
                                        </p>
                                        {h.eventName && (
                                          <p className="text-xs text-gray-600">
                                            <span className="font-medium text-gray-700">
                                              Event:
                                            </span>{" "}
                                            {h.eventName}
                                          </p>
                                        )}
                                        {h.guestCount && (
                                          <p className="text-xs text-gray-600">
                                            <span className="font-medium text-gray-700">
                                              Guests:
                                            </span>{" "}
                                            {h.guestCount}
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
                                              className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border w-fit ${d.verified ? "bg-green-50 text-green-600 border-green-200" : "bg-yellow-50 text-yellow-600 border-yellow-200"}`}
                                            >
                                              {d.docName} ·{" "}
                                              {d.verified
                                                ? "Verified"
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

          {activeSection === "documents" && (
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <h2 className="text-sm font-semibold text-gray-800">
                  Compliant Documents
                </h2>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-xs text-gray-400">
                  <tr>
                    <th className="text-left px-6 py-3">Hirer</th>
                    <th className="text-left px-6 py-3">Document</th>
                    <th className="text-left px-6 py-3">Type</th>
                    <th className="text-left px-6 py-3">Uploaded</th>
                    <th className="text-left px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {documents.map((d) => (
                    <tr
                      key={d.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-3 font-medium text-gray-800">
                        {d.hirer}
                      </td>
                      <td className="px-6 py-3 text-gray-600">{d.docName}</td>
                      <td className="px-6 py-3 text-gray-500">{d.type}</td>
                      <td className="px-6 py-3 text-gray-500">
                        {d.uploadedAt}
                      </td>
                      <td className="px-6 py-3">
                        <span
                          className={`text-xs font-semibold border rounded-full px-3 py-1 ${d.verified ? "bg-green-50 text-green-600 border-green-200" : "bg-yellow-50 text-yellow-600 border-yellow-200"}`}
                        >
                          {d.verified ? "Verified" : "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))}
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
              {comments.length === 0 ? (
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
                    {comments.map((c) => (
                      <tr
                        key={c.id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-6 py-3 font-medium text-gray-800 whitespace-nowrap">
                          {c.applicantName}
                        </td>
                        <td className="px-6 py-3 text-gray-600">{c.text}</td>
                        <td className="px-6 py-3 text-gray-400 whitespace-nowrap">
                          {c.createdAt}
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
                {applications.filter((a) => a.confirmed).length === 0 ? (
                  <div className="px-6 py-8 text-center text-xs text-gray-400">
                    No confirmed bookings yet. Approve and confirm from the
                    Applicants section.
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
                      {applications
                        .filter((a) => a.confirmed)
                        .map((a) => {
                          const hirerDocs = documents.filter(
                            (d) => d.hirer === a.name,
                          );
                          const hirerNote = comments.find(
                            (c) => c.applicantId === a.id,
                          );
                          return (
                            <tr
                              key={a.id}
                              className="hover:bg-gray-50 transition-colors"
                            >
                              <td className="px-6 py-3 font-medium text-gray-800 whitespace-nowrap">
                                {a.name}
                              </td>
                              <td className="px-6 py-3 text-gray-500 whitespace-nowrap">
                                {a.email}
                              </td>
                              <td className="px-6 py-3 text-gray-500 whitespace-nowrap">
                                {a.venue}
                              </td>
                              <td className="px-6 py-3 text-gray-500 whitespace-nowrap">
                                {a.date}
                              </td>
                              <td className="px-6 py-3">
                                {hirerDocs.length === 0 ? (
                                  <span className="text-xs text-gray-300">
                                    —
                                  </span>
                                ) : (
                                  <div className="flex flex-col gap-1">
                                    {hirerDocs.map((d) => (
                                      <span
                                        key={d.id}
                                        className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border w-fit ${d.verified ? "bg-green-50 text-green-600 border-green-200" : "bg-yellow-50 text-yellow-600 border-yellow-200"}`}
                                      >
                                        {d.docName} ·{" "}
                                        {d.verified ? "Verified" : "Pending"}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </td>
                              <td className="px-6 py-3 text-xs text-gray-500 max-w-[160px]">
                                {hirerNote ? (
                                  <span className="line-clamp-2">
                                    {hirerNote.text}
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
                      Venue
                    </label>
                    <select
                      value={blockForm.venue}
                      onChange={(e) =>
                        setBlockForm((f) => ({ ...f, venue: e.target.value }))
                      }
                      className="border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-blue-400"
                    >
                      {Object.keys(venueImageMap).map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">
                      From
                    </label>
                    <input
                      type="date"
                      value={blockForm.from}
                      onChange={(e) =>
                        setBlockForm((f) => ({ ...f, from: e.target.value }))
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
                      value={blockForm.to}
                      onChange={(e) =>
                        setBlockForm((f) => ({ ...f, to: e.target.value }))
                      }
                      className="border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-blue-400"
                    />
                  </div>
                  <button
                    onClick={addBlockedDate}
                    className="border border-blue-600 text-blue-600 font-semibold px-4 py-2 rounded-full text-xs hover:bg-blue-600 hover:text-white transition"
                  >
                    Block Dates
                  </button>
                </div>
                {blockedDates.length === 0 ? (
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
                      {blockedDates.map((b) => (
                        <tr
                          key={b.id}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-4 py-2 text-gray-700">{b.venue}</td>
                          <td className="px-4 py-2 text-gray-500">{b.from}</td>
                          <td className="px-4 py-2 text-gray-500">{b.to}</td>
                          <td className="px-4 py-2 text-right">
                            <button
                              onClick={() => removeBlockedDate(b.id)}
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
              const maskedEmail = profileEmail
                ? profileEmail.replace(
                    /^(.{3})([^@]*)(@.+)$/,
                    (_, a, _b, c) => `${a}******${c}`,
                  )
                : "";
              const initials = profileName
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
                      {profileAvatar ? (
                        <img
                          src={profileAvatar}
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

                    {profileAvatar && (
                      <button
                        type="button"
                        onClick={() => setProfileAvatar("")}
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
                          value={profileName}
                          onChange={(e) => setProfileName(e.target.value)}
                          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Phone
                        </label>
                        <input
                          type="text"
                          value={profilePhone}
                          onChange={(e) => setProfilePhone(e.target.value)}
                          placeholder="04XXXXXXXX"
                          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Bio <span className="text-gray-300">(optional)</span>
                        </label>
                        <textarea
                          value={profileBio}
                          onChange={(e) => setProfileBio(e.target.value)}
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
