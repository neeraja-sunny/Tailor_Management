"use client";

import { useState } from "react";
import { X } from "lucide-react";
import api from "@/lib/axios";

export default function AddCustomerModal({
  close,
  refresh,
}: {
  close: () => void;
  refresh: () => void;
}) {
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    gender: "",
  });

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async () => {
    setLoading(true);
    try {
      await api.post("/api/customers/create", form);
      refresh();
      close();
    } catch (err) {
      console.error("Failed to add customer", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="customer-modal fixed inset-x-0 bottom-0 top-20 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 pt-6 backdrop-blur-[2px] sm:p-6">
      <div className="max-h-full w-full max-w-xl overflow-y-auto rounded-[4px] bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-gray-200 bg-white px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Add New Customer</h2>
            <p className="mt-1 text-sm text-gray-500">Enter the customer’s contact and address details.</p>
          </div>
          <button type="button" onClick={close} aria-label="Close customer form" className="grid h-9 w-9 place-items-center rounded-[2px] text-gray-500 hover:bg-gray-100 hover:text-gray-900">
            <X size={19} />
          </button>
        </div>

        <div className="grid gap-4 px-6 py-5 sm:grid-cols-2">
          <Field label="Full name">
            <input required name="name" value={form.name} onChange={handleChange} placeholder="Customer name" className="customer-input" />
          </Field>
          <Field label="Phone number">
            <input required type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="Phone number" className="customer-input" />
          </Field>
          <Field label="Email address" wide>
            <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="name@example.com" className="customer-input" />
          </Field>
          <Field label="Street address" wide>
            <input name="address" value={form.address} onChange={handleChange} placeholder="House number and street" className="customer-input" />
          </Field>
          <Field label="City">
            <input name="city" value={form.city} onChange={handleChange} placeholder="City" className="customer-input" />
          </Field>
          <Field label="State">
            <input name="state" value={form.state} onChange={handleChange} placeholder="State" className="customer-input" />
          </Field>
          <Field label="Postal code">
            <input name="postalCode" inputMode="numeric" value={form.postalCode} onChange={handleChange} placeholder="Postal code" className="customer-input" />
          </Field>
          <Field label="Gender">
            <select name="gender" value={form.gender} onChange={handleChange} className="customer-input bg-white">
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </Field>
        </div>

        <div className="flex justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
          <button
            type="button"
            onClick={close}
            className="rounded-[2px] border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={submit}
            className="rounded-[2px] border border-brand-color bg-brand-color px-5 py-2.5 text-sm font-semibold text-white hover:bg-transparent hover:text-brand-color disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, wide = false, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <label className={`block text-sm font-semibold text-gray-700 ${wide ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 block">{label}</span>
      {children}
    </label>
  );
}
