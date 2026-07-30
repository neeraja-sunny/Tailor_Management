"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { useAuth } from "@/app/context/AuthContext";
import { Building2, Plus, X } from "lucide-react";

export default function BoutiqueSettingsPage() {
  const { user, setUser } = useAuth();

  const [boutiques, setBoutiques] = useState<any[]>([]);
  const [dailyOrderLimit, setDailyOrderLimit] = useState<number | null>(null);

  const [isEditingLimit, setIsEditingLimit] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const [showSwitchModal, setShowSwitchModal] = useState(false);
  const [selectedBoutique, setSelectedBoutique] = useState<any>(null);
  const [isSwitching, setIsSwitching] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [formError, setFormError] = useState("");
  const [newBoutique, setNewBoutique] = useState({
    name: "",
    tailorType: "both",
    dailyOrderLimit: 15,
    phone: "",
    address: "",
  });

  const loadBoutiques = async () => {
    const { data } = await api.get("/api/boutique/my-boutiques");
    setBoutiques(data);
  };

  const loadDailyLimit = async () => {
    const { data } = await api.get("/api/boutique/daily-limit");
    setDailyOrderLimit(data?.dailyOrderLimit ?? null);
  };

  useEffect(() => {
    Promise.all([loadBoutiques(), loadDailyLimit()]).catch(() => {
      setStatusMessage("Unable to load boutique settings");
    });
  }, [user?.activeBoutique]);

  const saveLimit = async () => {
    try {
      setIsSaving(true);
      await api.put("/api/boutique/update-daily-limit", {
        dailyOrderLimit,
      });

      setIsEditingLimit(false);
      setStatusMessage("Daily order limit saved successfully");
    } catch {
      setStatusMessage("Failed to update daily order limit");
    } finally {
      setIsSaving(false);
      setTimeout(() => setStatusMessage(""), 3000);
    }
  };

const switchBoutique = async () => {
  if (!selectedBoutique) return;

  try {
    setIsSwitching(true);
    const res = await api.post("/api/boutique/switch", {
      boutiqueId: selectedBoutique._id,
    });

    setUser(res.data.user);
    setStatusMessage(`${selectedBoutique.name} is now active`);
    await loadDailyLimit();
  } catch (error: any) {
    setStatusMessage(error.response?.data?.message || "Failed to switch boutique");
  } finally {
    setIsSwitching(false);
    setShowSwitchModal(false);
  }
};

const createBoutique = async (event: React.FormEvent) => {
  event.preventDefault();
  if (!newBoutique.name.trim()) {
    setFormError("Boutique name is required");
    return;
  }
  try {
    setIsCreating(true);
    setFormError("");
    const { data } = await api.post("/api/boutique/create", newBoutique);
    setBoutiques((current) => [...current, data.boutique]);
    if (data.user) setUser(data.user);
    setNewBoutique({ name: "", tailorType: "both", dailyOrderLimit: 15, phone: "", address: "" });
    setShowCreateModal(false);
    setStatusMessage("Boutique added successfully");
  } catch (error: any) {
    setFormError(error.response?.data?.message || "Unable to add boutique");
  } finally {
    setIsCreating(false);
  }
};


  return (
    <div className="mx-auto max-w-2xl space-y-8 px-4 pb-4 pt-8 sm:px-6 sm:pb-6 sm:pt-10 lg:px-8 lg:pb-8 lg:pt-12">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-brand-color">Boutique Settings</h1>
          <p className="mt-3 text-lg font-semibold text-gray-600">Manage your boutiques and configure each workspace.</p>
        </div>
        
      </div>

      {/* Daily Order Limit Card */}
      <div className="border rounded-[4px] p-6 bg-white text-center">
        <h2 className="text-xl font-semibold text-gray-800 mb-2">
          Daily Order Limit
        </h2>
        <p className="text-md font-semibold text-gray-600 mb-4">
          Set the maximum number of orders allowed per day for the active boutique.
        </p>

        <div className="flex items-center gap-4">
          {dailyOrderLimit === null ? (
  <div className="w-32 h-10 bg-gray-200 animate-pulse rounded-[4px]" />
) : (
  <input
    type="number"
    min={1}
    disabled={!isEditingLimit}
    value={dailyOrderLimit}
    onChange={(e) => setDailyOrderLimit(Number(e.target.value))}
    className={`w-32 border rounded-[2px] px-3 py-2 text-lg
      ${!isEditingLimit ? "bg-gray-100 cursor-not-allowed" : ""}`}
  />
)}


          {isEditingLimit ? (
            <button
              onClick={saveLimit}
              disabled={isSaving}
              className="bg-brand-color text-white px-5 py-2 rounded-[2px] font-semibold hover:bg-brand-color/80 disabled:opacity-50"
            >
              {isSaving ? "Saving..." : "Save"}
            </button>
          ) : (
            <button
              onClick={() => setIsEditingLimit(true)}
              className="border border-brand-color text-white transition duration-100 px-5 py-2 rounded-[2px] font-semibold hover:bg-brand-color/0 bg-brand-color hover:text-brand-color border-brand-color"
            >
              Edit
            </button>
          )}
        </div>

        {statusMessage && (
          <p className="text-sm text-brand-color mt-3">{statusMessage}</p>
        )}
      </div>

      {/* Boutiques Section */}
      <div>
        <div className="flex justify-between mb-5">
        <h2 className="text-2xl font-bold text-brand-color mb-4">
          My Boutiques
        </h2>
        <button type="button" onClick={() => setShowCreateModal(true)} className="flex items-center w-fit justify-center gap-2 rounded-[2px] border border-brand-color bg-brand-color px-5 py-3 text-sm font-semibold text-white hover:bg-transparent hover:text-brand-color">
           Add boutique
        </button>
        </div>

        <div className="space-y-4">
          {boutiques.map((b) => {
            const isActive = user?.activeBoutique === b._id;

            return (
              <div
                key={b._id}
                className={`flex justify-between items-center p-5 rounded-[4px] border
                ${isActive ? " bg-brand-color/10" : "border-gray-200 bg-white"}`}
              >
                <div>
                  <p className="text-lg font-semibold text-gray-900">
                    {b.name}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {isActive
                      ? "Currently active boutique"
                      : "Switch to manage this boutique"}
                  </p>
                </div>

                {isActive ? (
                  <span className="text-sm font-semibold bg-emerald-600 border  text-white px-4 py-2 rounded-[2px]">
                    Active
                  </span>
                ) : (
                  <button
                    onClick={() => {
                      setSelectedBoutique(b);
                      setShowSwitchModal(true);
                    }}

                    className="rounded-[2px] border border-brand-color bg-brand-color px-4 py-2 font-semibold text-white hover:bg-transparent hover:text-brand-color"
                  >
                    Switch
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {showSwitchModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
    <div className="w-full max-w-md rounded-[4px] bg-white p-6 shadow-lg">
      <h2 className="mb-2 text-center text-xl font-bold text-brand-color">
        Switch Boutique?
      </h2>

      <p className="text-gray-600 mb-6 font-semibold text-center">
        You are about to switch to{" "}
        <span className="font-bold text-gray-900 text-lg">
          {selectedBoutique?.name}.
        </span>
        <br />
        All dashboard data will now reflect this boutique.
      </p>

      <div className="flex justify-end gap-3">
        <button
          onClick={() => setShowSwitchModal(false)}
          disabled={isSwitching}
          className="px-4 py-2 rounded-lg border font-semibold text-gray-700 hover:bg-gray-100"
        >
          Cancel
        </button>

        <button
          onClick={switchBoutique}
          disabled={isSwitching}
          className="rounded-[2px] border border-brand-color bg-brand-color px-4 py-2 font-semibold text-white hover:bg-transparent hover:text-brand-color disabled:opacity-50"
        >
          {isSwitching ? "Switching..." : "Yes, Switch"}
        </button>
      </div>
    </div>
  </div>
)}

      {showCreateModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <form onSubmit={createBoutique} className="w-full max-w-lg rounded-[4px] bg-white shadow-xl">
            <div className="flex items-start justify-between border-b border-gray-200 p-6">
              <div className="flex gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-[2px] bg-brand-color/10 text-brand-color"><Building2 size={20} /></span>
                <div><h2 className="text-xl font-bold text-gray-900">Add another boutique</h2><p className="mt-1 text-sm text-gray-500">This boutique gets separate staff, customers, orders, and settings.</p></div>
              </div>
              <button type="button" onClick={() => setShowCreateModal(false)} aria-label="Close add boutique"><X size={20} /></button>
            </div>
            <div className="grid gap-4 p-6 sm:grid-cols-2">
              <label className="sm:col-span-2"><span className="mb-1.5 block text-sm font-semibold text-gray-700">Boutique name</span><input required value={newBoutique.name} onChange={(event) => setNewBoutique({ ...newBoutique, name: event.target.value })} className="h-11 w-full border border-gray-300 px-3 outline-none focus:border-brand-color" placeholder="e.g. Tani Bridal Studio" /></label>
              <label><span className="mb-1.5 block text-sm font-semibold text-gray-700">Tailoring type</span><select value={newBoutique.tailorType} onChange={(event) => setNewBoutique({ ...newBoutique, tailorType: event.target.value })} className="h-11 w-full border border-gray-300 bg-white px-3 outline-none focus:border-brand-color"><option value="both">Ladies and gents</option><option value="ladies">Ladies</option><option value="gents">Gents</option></select></label>
              <label><span className="mb-1.5 block text-sm font-semibold text-gray-700">Daily order limit</span><input type="number" min="1" value={newBoutique.dailyOrderLimit} onChange={(event) => setNewBoutique({ ...newBoutique, dailyOrderLimit: Math.max(Number(event.target.value) || 1, 1) })} className="h-11 w-full border border-gray-300 px-3 outline-none focus:border-brand-color" /></label>
              <label><span className="mb-1.5 block text-sm font-semibold text-gray-700">Phone</span><input type="tel" value={newBoutique.phone} onChange={(event) => setNewBoutique({ ...newBoutique, phone: event.target.value })} className="h-11 w-full border border-gray-300 px-3 outline-none focus:border-brand-color" /></label>
              <label><span className="mb-1.5 block text-sm font-semibold text-gray-700">Address</span><input value={newBoutique.address} onChange={(event) => setNewBoutique({ ...newBoutique, address: event.target.value })} className="h-11 w-full border border-gray-300 px-3 outline-none focus:border-brand-color" /></label>
              {formError && <p role="alert" className="sm:col-span-2 border border-red-200 bg-red-50 p-3 text-sm text-red-700">{formError}</p>}
            </div>
            <div className="flex justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
              <button type="button" onClick={() => setShowCreateModal(false)} className="border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700">Cancel</button>
              <button type="submit" disabled={isCreating} className="border border-brand-color bg-brand-color px-5 py-2 text-sm font-semibold text-white hover:bg-transparent hover:text-brand-color disabled:opacity-50">{isCreating ? "Adding..." : "Add boutique"}</button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
