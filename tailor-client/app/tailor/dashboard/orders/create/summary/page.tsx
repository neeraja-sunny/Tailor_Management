"use client";

import { useEffect, useMemo, useState } from "react";
import { useOrder } from "@/app/context/OrderContext";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import Link from "next/link";
import { ChevronLeft, UsersRound, WandSparkles } from "lucide-react";

const WORK_TYPES = ["cutting", "stitching", "embroidery", "finishing", "alteration"];

type StaffOption = {
  _id: string;
  fullName?: string;
  email: string;
  staffSkills: string[];
  weeklyAssigned: number;
  weeklyOrderLimit: number;
  monthlyAssigned: number;
  monthlyOrderLimit: number;
};

type AssignmentState = Record<number, Record<string, string>>;

const normalizeStaff = (staff: Partial<StaffOption>): StaffOption => ({
  _id: staff._id || "",
  fullName: staff.fullName || "",
  email: staff.email || "",
  staffSkills: Array.isArray(staff.staffSkills) ? staff.staffSkills.map((skill) => skill.toLowerCase()) : [],
  weeklyAssigned: Number(staff.weeklyAssigned) || 0,
  weeklyOrderLimit: Number(staff.weeklyOrderLimit) || 10,
  monthlyAssigned: Number(staff.monthlyAssigned) || 0,
  monthlyOrderLimit: Number(staff.monthlyOrderLimit) || 40,
});

export default function OrderSummaryPage() {
  const { orderData } = useOrder();
  const router = useRouter();
  const [staffList, setStaffList] = useState<StaffOption[]>([]);
  const [assignments, setAssignments] = useState<AssignmentState>({});
  const [loadingStaff, setLoadingStaff] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/api/staff/get")
      .then(({ data }) => setStaffList(Array.isArray(data.staff) ? data.staff.map(normalizeStaff) : []))
      .catch(() => setError("Unable to load staff. You can still create the order and assign staff later."))
      .finally(() => setLoadingStaff(false));
  }, []);

  const assignedCount = useMemo(
    () => Object.values(assignments).reduce((total, outfit) => total + Object.values(outfit).filter(Boolean).length, 0),
    [assignments]
  );

  const eligibleStaff = (workType: string) =>
    [...staffList]
      .filter((staff) => staff.staffSkills.length === 0 || staff.staffSkills.includes(workType))
      .sort((a, b) => {
        const aLoad = a.weeklyAssigned / Math.max(a.weeklyOrderLimit, 1);
        const bLoad = b.weeklyAssigned / Math.max(b.weeklyOrderLimit, 1);
        return aLoad - bLoad;
      });

  const setAssignment = (outfitIndex: number, workType: string, staffId: string) => {
    setAssignments((current) => ({
      ...current,
      [outfitIndex]: { ...(current[outfitIndex] || {}), [workType]: staffId },
    }));
  };

  const autoDistribute = () => {
    const localLoads = new Map(staffList.map((staff) => [staff._id, staff.weeklyAssigned]));
    const next: AssignmentState = {};

    (orderData.outfits || []).forEach((_: any, outfitIndex: number) => {
      next[outfitIndex] = {};
      WORK_TYPES.forEach((workType) => {
        const eligible = eligibleStaff(workType).sort((a, b) => {
          const aLoad = (localLoads.get(a._id) || 0) / Math.max(a.weeklyOrderLimit, 1);
          const bLoad = (localLoads.get(b._id) || 0) / Math.max(b.weeklyOrderLimit, 1);
          return aLoad - bLoad;
        });
        const selected = eligible[0];
        if (selected) {
          next[outfitIndex][workType] = selected._id;
          localLoads.set(selected._id, (localLoads.get(selected._id) || 0) + 1);
        }
      });
    });
    setAssignments(next);
  };

  const buildOutfitsPayload = () =>
    (orderData.outfits || []).map((item: any, outfitIndex: number) => ({
      name: item.name,
      category: item.category || "",
      quantity: item.quantity || 1,
      type: item.type || "stitching",
      inspirationLink: item.inspirationLink || "",
      audioUrl: item.audioUrl || "",
      specialInstructions: item.specialInstructions || "",
      referenceImages: (item.referenceImages || []).map((image: any) =>
        typeof image === "string" ? { url: image, publicId: null } : image
      ),
      measurements: item.measurements || null,
      stitchOptions: item.stitchOptions || {},
      stitchingPrice: Number(item.stitchingPrice || 0),
      additionalPrice: Number(item.additionalPrice || 0),
      trialDate: item.trialDate || null,
      deliveryDate: item.deliveryDate || null,
      workAssignments: Object.entries(assignments[outfitIndex] || {})
        .filter(([, staffId]) => Boolean(staffId))
        .map(([workType, staffId]) => ({ workType, staffId })),
    }));

  const validate = () => {
    if (!orderData.customerId) return "Customer missing";
    if (!orderData.outfits?.length) return "No outfits selected";
    for (const outfit of orderData.outfits) {
      if (!outfit.type) return `Type missing for ${outfit.name}`;
      if (!outfit.stitchingPrice) return `Price missing for ${outfit.name}`;
    }
    return null;
  };

  const submit = async (status: "active" | "draft") => {
    const validationError = status === "active" ? validate() : null;
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const { data } = await api.post("/api/orders/create", {
        customerId: orderData.customerId,
        advanceGiven: orderData.advanceGiven || 0,
        notes: orderData.notes || "",
        outfits: buildOutfitsPayload(),
        status,
        forceDeliveryDate: orderData.forceDeliveryDate || false,
      });
      router.replace(`/tailor/dashboard/orders/${data.orderId}`);
    } catch (requestError: any) {
      setError(requestError.response?.data?.message || "Order submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-7 p-6">
      <Link href="/tailor/dashboard/orders/create/order-details" className="flex items-center gap-1 text-gray-600 hover:text-brand-color">
        <ChevronLeft size={20} /> Back to Order Details
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-gray-900">Order summary</h1>
        <p className="mt-1 text-sm text-gray-500">Review the order and assign each stage of work before confirming.</p>
      </div>

      <section className="space-y-4">
        {(orderData.outfits || []).map((outfit: any, outfitIndex: number) => (
          <article key={`${outfit.name}-${outfitIndex}`} className="border border-gray-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-gray-50 px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">{outfit.name}</h2>
                <p className="mt-0.5 text-xs capitalize text-gray-500">{outfit.type} · Quantity {outfit.quantity || 1}</p>
              </div>
              <div className="text-right text-sm">
                <p className="font-bold text-gray-900">₹{Number(outfit.stitchingPrice || 0) + Number(outfit.additionalPrice || 0)}</p>
                <p className="text-xs text-gray-500">Delivery: {outfit.deliveryDate ? new Date(outfit.deliveryDate).toLocaleString() : "Not selected"}</p>
              </div>
            </div>

            <div className="p-5">
              <div className="mb-4 flex items-center gap-2">
                <UsersRound size={18} className="text-brand-color" />
                <h3 className="font-bold text-gray-900">Assign work</h3>
                <span className="ml-auto text-xs font-semibold text-gray-500">
                  {Object.values(assignments[outfitIndex] || {}).filter(Boolean).length}/{WORK_TYPES.length} assigned
                </span>
              </div>

              {loadingStaff ? (
                <p className="text-sm text-gray-500">Loading available staff...</p>
              ) : staffList.length === 0 ? (
                <p className="border border-dashed border-gray-300 p-4 text-sm text-gray-500">No active staff found. Create the order now and assign staff later.</p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {WORK_TYPES.map((workType) => {
                    const eligible = eligibleStaff(workType);
                    return (
                      <label key={workType} className="text-sm font-semibold capitalize text-gray-700">
                        {workType}
                        <select value={assignments[outfitIndex]?.[workType] || ""} onChange={(event) => setAssignment(outfitIndex, workType, event.target.value)} className="mt-1.5 h-11 w-full border border-gray-300 bg-white px-3 font-normal text-gray-800 outline-none focus:border-brand-color">
                          <option value="">Assign later</option>
                          {eligible.map((staff, index) => (
                            <option key={staff._id} value={staff._id}>
                              {index === 0 ? "Recommended · " : ""}{staff.fullName || staff.email} · {staff.weeklyAssigned}/{staff.weeklyOrderLimit} week
                            </option>
                          ))}
                        </select>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </article>
        ))}
      </section>

      {staffList.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-gray-200 bg-white p-4">
          <div><p className="font-bold text-gray-900">{assignedCount} work stages assigned</p><p className="text-xs text-gray-500">Auto distribution uses skills and current weekly workload.</p></div>
          <button type="button" onClick={autoDistribute} className="inline-flex items-center gap-2 border border-brand-color bg-brand-color px-4 py-2.5 text-sm font-semibold text-white hover:bg-transparent hover:text-brand-color"><WandSparkles size={16} />Auto distribute all</button>
        </div>
      )}

      {error && <p role="alert" className="border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="flex flex-wrap justify-end gap-3">
        <button type="button" disabled={submitting} onClick={() => submit("draft")} className="border border-gray-300 bg-white px-5 py-2.5 font-semibold text-gray-700 hover:border-brand-color hover:text-brand-color disabled:opacity-50">Save as draft</button>
        <button type="button" disabled={submitting} onClick={() => submit("active")} className="border border-brand-color bg-brand-color px-5 py-2.5 font-semibold text-white hover:bg-transparent hover:text-brand-color disabled:opacity-50">{submitting ? "Creating order..." : "Confirm order"}</button>
      </div>
    </div>
  );
}
