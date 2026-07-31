"use client";

import { useEffect, useState } from "react";
import api, { setAccessToken } from "@/lib/axios";
import { useAuth } from "@/app/context/AuthContext";
import Link from "next/link";
import { BadgeCheck, Building2, ChevronLeft, Globe2, Mail, Pencil, Phone, ShieldCheck, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const router = useRouter();
  const { user, setUser } = useAuth();

  const [boutiques, setBoutiques] = useState<any[]>([]);
  const [profileDetails, setProfileDetails] = useState<any>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
      if (user?.role !== "owner") return;
      api.get("/api/boutique/my-boutiques").then(res => {
        setBoutiques(res.data);
      }).catch(() => setBoutiques([]));
      api.get("/api/user/get-profile").then(res => {
        setProfileDetails(res.data.user);
      }).catch(() => setProfileDetails(null));
    }, [user?.role]);

    const profileImage = user?.userPhoto || profileDetails?.userPhoto || "/images/tailor profile.png";

  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    setDeleteError("");
    try {
      await api.delete("/api/user/account", {
        data: {
          password: deletePassword,
          confirmation: deleteConfirmation,
        },
      });
      setAccessToken(null);
      setUser(null);
      router.replace("/auth");
    } catch (error: any) {
      setDeleteError(error.response?.data?.message || "Unable to delete account");
    } finally {
      setDeletingAccount(false);
    }
  };

return (
<div className="profile-page mx-auto mt-12 max-w-4xl space-y-8 px-4">
  <Link
    href="/tailor/dashboard"
    className="text-gray-500 hover:text-gray-700 flex items-center gap-1 text-sm"
  >
  <ChevronLeft size={18} />
  Back to Dashboard
  </Link>

  <div className="relative overflow-hidden rounded-[4px] border border-gray-200 bg-white p-8 shadow-sm">
    <div className="absolute inset-x-0 top-0 h-1 bg-brand-color" />
      <Link href="/tailor/profile/edit" className="absolute right-5 top-5 z-10 inline-flex items-center gap-2 rounded-[2px] border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-brand-color hover:text-brand-color">
        <Pencil size={15} /> Edit profile
      </Link>

    <div className="mb-8 flex flex-col items-center gap-4 pt-5 text-center">
      <div className="relative">
        <img
        key={profileImage}
          src={profileImage}
          alt="Profile"
          className="h-44 w-44 rounded-full border-4 border-white object-cover shadow-md ring-1 ring-gray-300 sm:h-52 sm:w-52"
        />
</div>

      <div className="text-center font-semibold">
        <h1 className="text-3xl font-bold text-gray-900">
          {user?.fullName || profileDetails?.fullName || "Your Name"}
        </h1>
        <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold capitalize text-brand-color">
          <BadgeCheck size={16} /> {user?.role} account
        </p>
      </div>
    </div>

  </div>

  <section className="rounded-[4px] border border-gray-200 bg-white p-8 shadow-sm">
    <div className="mb-6 text-center">
      {/* <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-color">Owner profile</p> */}
      <h2 className="mt-2 text-2xl font-bold text-gray-900">Account information</h2>
      <p className="mt-1 text-sm text-gray-500">Your identity and business access in TailorPro.</p>
    </div>

    <div className="grid gap-3 sm:grid-cols-2">
      <ProfileDetail icon={<Mail size={18} />} label="Email address" value={user?.email || "Not added"} />
      <ProfileDetail icon={<Phone size={18} />} label="Phone number" value={user?.phone || profileDetails?.phone || "Not added"} />
      <ProfileDetail icon={<ShieldCheck size={18} />} label="Account role" value={`${user?.role || "User"} · ${user?.isProfileCompleted ? "Profile complete" : "Profile incomplete"}`} />
      <ProfileDetail icon={<Building2 size={18} />} label="Boutiques owned" value={String(boutiques.length)} />
      {profileDetails?.businessName && <ProfileDetail icon={<Building2 size={18} />} label="Business name" value={profileDetails.businessName} />}
      {profileDetails?.country && <ProfileDetail icon={<Globe2 size={18} />} label="Country" value={profileDetails.country} />}
    </div>

    {user?.role === "owner" && (
      <div className="mt-8 border-t border-gray-200 pt-6">
        <div className="flex items-end justify-between gap-4"><div>
          {/* <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-color">Boutique directory</p> */}
        <h3 className="mt-1 text-lg font-bold text-gray-900">Your boutiques</h3></div><Link href="/tailor/dashboard/boutiques" className="text-sm font-semibold text-brand-color hover:underline">Manage boutiques</Link></div>
        {boutiques.length > 0 ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {boutiques.map((boutique) => (
              <Link key={boutique._id} href="/tailor/dashboard/boutiques" className="flex items-center gap-3 rounded-[2px] border border-gray-200 bg-gray-50 p-4 transition hover:border-brand-color hover:bg-white">
                <span className="grid h-10 w-10 place-items-center rounded-[2px] bg-brand-color/10 text-brand-color"><Building2 size={18} /></span>
                <span><span className="block font-semibold text-gray-900">{boutique.name}</span><span className="mt-0.5 block text-xs text-gray-500">{String(boutique._id) === user?.activeBoutique ? "Active boutique" : "Owner access"}</span></span>
              </Link>
            ))}
          </div>
        ) : <p className="mt-4 border border-dashed border-gray-300 p-5 text-center text-sm text-gray-500">No boutiques found.</p>}
      </div>
    )}
  </section>

  <section className="border border-red-200 bg-white p-6">
    <h2 className="text-lg font-bold text-gray-900">Delete Account</h2>
    <p className="mt-2 text-sm text-gray-600">
      Disables your login and staff access. Boutique, order, customer, and payment records are retained.
    </p>
    <button
      type="button"
      onClick={() => setDeleteOpen(true)}
      className="mt-5 flex items-center gap-2 border border-red-600 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
    >
      <Trash2 size={17} />
      Delete Account
    </button>
  </section>

  {deleteOpen && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md bg-white p-6 shadow-lg">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Confirm Account Deletion</h2>
          <button type="button" onClick={() => setDeleteOpen(false)} aria-label="Close account deletion" title="Close"><X /></button>
        </div>
        <p className="mt-3 text-sm text-gray-600">Enter your password and type <strong>{user?.email}</strong> to confirm.</p>
        <label className="mt-5 block text-sm font-medium text-gray-700">
          Password
          <input type="password" value={deletePassword} onChange={(event) => setDeletePassword(event.target.value)} className="mt-1.5 h-11 w-full border border-gray-300 px-3 outline-none focus:border-red-500" />
        </label>
        <label className="mt-4 block text-sm font-medium text-gray-700">
          Confirm email
          <input type="email" value={deleteConfirmation} onChange={(event) => setDeleteConfirmation(event.target.value)} className="mt-1.5 h-11 w-full border border-gray-300 px-3 outline-none focus:border-red-500" />
        </label>
        {deleteError && <p role="alert" className="mt-4 border border-red-200 bg-red-50 p-3 text-sm text-red-700">{deleteError}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={() => setDeleteOpen(false)} className="border border-gray-300 px-4 py-2 text-sm font-semibold">Keep Account</button>
          <button type="button" onClick={handleDeleteAccount} disabled={deletingAccount || !deletePassword || deleteConfirmation.toLowerCase() !== user?.email?.toLowerCase()} className="bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">
            {deletingAccount ? "Deleting..." : "Delete Account"}
          </button>
        </div>
      </div>
    </div>
  )}

</div>

  );
}

function ProfileDetail({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div className="flex items-center gap-3 rounded-[2px] border border-gray-200 bg-gray-50 p-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-[2px] bg-brand-color/10 text-brand-color">{icon}</span><div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{label}</p><p className="mt-1 truncate text-sm font-bold capitalize text-gray-800">{value}</p></div></div>;
}
