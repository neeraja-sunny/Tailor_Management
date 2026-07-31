"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, ChevronLeft, Save, Trash2 } from "lucide-react";
import api from "@/lib/axios";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { useAuth } from "@/app/context/AuthContext";

type OwnerForm = {
  fullName: string;
  phone: string;
  businessName: string;
  country: string;
  userPhoto: string;
};

export default function EditProfilePage() {
  const router = useRouter();
  const { user, setUser } = useAuth();
  const [form, setForm] = useState<OwnerForm>({
    fullName: "",
    phone: "",
    businessName: "",
    country: "",
    userPhoto: "",
  });
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    api.get("/api/user/get-profile")
      .then(({ data }) => {
        const details = data.user || {};
        setForm({
          fullName: details.fullName || user.fullName || "",
          phone: details.phone || user.phone || "",
          businessName: details.businessName || "",
          country: details.country || "",
          userPhoto: details.userPhoto || user.userPhoto || "",
        });
      })
      .catch(() => setError("Unable to load your profile details."));
  }, [user]);

  const update = (field: keyof OwnerForm, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const userPhoto = photoFile ? await uploadToCloudinary(photoFile) : form.userPhoto;
      const { data } = await api.put("/api/user/profile", { ...form, userPhoto });
      setUser(data.user);
      router.push("/tailor/profile");
    } catch (saveError: any) {
      setError(saveError.response?.data?.message || "Profile update failed.");
    } finally {
      setLoading(false);
    }
  };

  const removeProfilePhoto = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPhotoFile(null);
    setPreview("");
    update("userPhoto", "");
  };

  const profileImage = preview || form.userPhoto || "/images/tailor profile.png";

  return (
    <main className="profile-page mx-auto mt-12 max-w-3xl px-4 pb-12">
      <Link href="/tailor/profile" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-brand-color">
        <ChevronLeft size={18} /> Back to profile
      </Link>

      <form onSubmit={handleSave} className="mt-5 overflow-hidden rounded-[4px] border border-gray-200 bg-white shadow-sm">
        <div className="h-1 bg-brand-color" />
        <div className="border-b border-gray-200 px-6 py-5 sm:px-8">
          <h1 className="text-2xl font-bold text-gray-900">Edit owner details</h1>
          <p className="mt-1 text-sm text-gray-500">Update the information displayed on your TailorPro profile.</p>
        </div>

        <div className="space-y-8 p-6 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              
              <img src={profileImage} alt="Profile preview" className="h-44 w-44 rounded-full border-4 border-white object-cover shadow-md ring-1 ring-gray-300 sm:h-52 sm:w-52" />
              {(preview || form.userPhoto) && (
                <button
                  type="button"
                  onClick={removeProfilePhoto}
                  aria-label="Remove profile photo"
                  title="Remove profile photo"
                  className="absolute bottom-2 left-1 grid h-11 w-11 place-items-center rounded-full border-2 border-white bg-white text-red-600 shadow transition hover:border-red-600 hover:bg-red-600 hover:text-white"
                >
                  <Trash2 size={18} />
                </button>
              )}
              <label className="absolute bottom-2 right-1 grid h-11 w-11 cursor-pointer place-items-center rounded-full border-2 border-white bg-brand-color text-white shadow transition hover:bg-white hover:text-brand-color">
                <Camera size={18} />
                <span className="sr-only">Change profile photo</span>
                <input type="file" accept="image/*" className="hidden" onChange={(event) => {
                  const file = event.target.files?.[0] || null;
                  setPhotoFile(file);
                  setPreview(file ? URL.createObjectURL(file) : "");
                }} />
              </label>
            </div>
            <p className="mt-3 text-sm font-semibold text-gray-700">Profile photo</p>
            <p className="text-xs text-gray-500">Use a clear square image for the best result.</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full name" value={form.fullName} onChange={(value) => update("fullName", value)} required />
            <Field label="Phone number" value={form.phone} onChange={(value) => update("phone", value)} type="tel" />
            <Field label="Business name" value={form.businessName} onChange={(value) => update("businessName", value)} />
            <Field label="Country" value={form.country} onChange={(value) => update("country", value)} />
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">Email address</label>
              <input value={user?.email || ""} disabled className="h-12 w-full rounded-[2px] border border-gray-200 bg-gray-100 px-4 text-gray-500" />
              <p className="mt-1.5 text-xs text-gray-500">Your verified login email cannot be changed here.</p>
            </div>
          </div>

          {error && <p role="alert" className="border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        </div>

        <div className="flex justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4 sm:px-8">
          <Link href="/tailor/profile" className="rounded-[2px] border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:border-brand-color hover:text-brand-color">Cancel</Link>
          <button disabled={loading} className="inline-flex items-center gap-2 rounded-[2px] border border-brand-color bg-brand-color px-5 py-2.5 text-sm font-semibold text-white hover:bg-transparent hover:text-brand-color disabled:opacity-50">
            <Save size={16} /> {loading ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </main>
  );
}

function Field({ label, value, onChange, type = "text", required = false }: { label: string; value: string; onChange: (value: string) => void; type?: string; required?: boolean }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-gray-700">{label}</span>
      <input type={type} value={value} required={required} onChange={(event) => onChange(event.target.value)} className="h-12 w-full rounded-[2px] border border-gray-300 bg-white px-4 outline-none transition focus:border-brand-color focus:ring-2 focus:ring-brand-color/10" />
    </label>
  );
}
