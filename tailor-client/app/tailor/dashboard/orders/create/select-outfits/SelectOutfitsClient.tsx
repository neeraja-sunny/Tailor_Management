"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useOrder } from "@/app/context/OrderContext";
import { useState, useEffect } from "react";
import { Check, ImagePlus, Pencil, Trash2 } from "lucide-react";
import { uploadToCloudinary } from "@/lib/cloudinary";
import api from "@/lib/axios";
import WebpImage from "@/components/WebpImage";

interface Outfit {
  _id?: string;
  name: string;
  quantity: number;
  image?: string;
  isDefault?: boolean;
}

export default function SelectOutfitsClient() {
  const router = useRouter();
  const params = useSearchParams();
  const customerId = params?.get("customerId") || "";

  const { setOrderData } = useOrder();
  const [selected, setSelected] = useState<Outfit[]>([]);
  const [customName, setCustomName] = useState("");
  const [customImage, setCustomImage] = useState<File | null>(null);
const [uploading, setUploading] = useState(false);
const [outfits, setOutfits] = useState<Outfit[]>([]);
const [preview, setPreview] = useState<string | null>(null);
const [deletingOutfitId, setDeletingOutfitId] = useState("");
const [deleteError, setDeleteError] = useState("");
const [editingOutfitId, setEditingOutfitId] = useState("");


useEffect(() => {
  const fetchOutfits = async () => {
    try {
      const { data } = await api.get("/api/outfits/get", {
        params: { userId: "CURRENT_USER_ID" },
      });
      setOutfits(data);
    } catch (err) {
      console.error("Fetch outfits failed", err);
    }
  };

  fetchOutfits();
}, []);



  const toggleOutfit = (outfit: Outfit) => {
    const idx = selected.findIndex((selectedOutfit) =>
      outfit._id ? selectedOutfit._id === outfit._id : selectedOutfit.name === outfit.name
    );
    if (idx >= 0) {
      setSelected(selected.filter((_, i) => i !== idx));
    } else {
      setSelected([...selected, { ...outfit, quantity: 1 }]);
    }
  };

  const updateQty = (index: number, qty: number) => {
    const updated = [...selected];
    updated[index].quantity = Math.max(1, qty || 1);
    setSelected(updated);
  };

  const remove = (index: number) => {
    if (!window.confirm(`Remove ${selected[index]?.name || "this outfit"} from the order?`)) return;
    setSelected((prev) => prev.filter((_, i) => i !== index));
  };

const addCustomOutfit = async () => {
  if (!customName.trim()) return;

  try {
    setUploading(true);

    let imageUrl: string | undefined;

    if (customImage) {
      imageUrl = await uploadToCloudinary(customImage);
    }

    const { data: savedOutfit } = await api.post("/api/outfits/create", {
      name: customName.trim(),
      image: imageUrl,
      userId: "CURRENT_USER_ID",
    });

    setOutfits((prev) => [...prev, savedOutfit]);

    setSelected((prev) => [
      ...prev,
      {
        _id: savedOutfit._id,
        name: savedOutfit.name,
        quantity: 1,
        image: savedOutfit.image,
      },
    ]);

    setCustomName("");
    setCustomImage(null);
  } catch (error) {
    console.error("Create outfit failed:", error);
  } finally {
    setUploading(false);
  }
};

const deleteCustomOutfit = async (outfit: Outfit) => {
  if (!outfit._id) return;
  if (!window.confirm(`Delete ${outfit.name} from your saved outfits?`)) return;

  try {
    setDeletingOutfitId(outfit._id);
    setDeleteError("");
    await api.delete(`/api/outfits/${outfit._id}`);
    setOutfits((current) => current.filter((item) => item._id !== outfit._id));
    setSelected((current) => current.filter((item) => item._id !== outfit._id));
  } catch (error: any) {
    setDeleteError(error.response?.data?.message || "Unable to delete outfit");
  } finally {
    setDeletingOutfitId("");
  }
};

const updateSavedOutfit = (updated: Outfit, previousName: string) => {
  setOutfits((current) => current.map((item) => item._id === updated._id ? { ...item, ...updated } : item));
  setSelected((current) => current.map((item) =>
    item._id === updated._id || (!item._id && item.name === previousName)
      ? { ...item, ...updated, quantity: item.quantity }
      : item
  ));
};

const renameOutfit = async (outfit: Outfit) => {
  if (!outfit._id) return;
  const name = window.prompt("Enter the outfit name", outfit.name)?.trim();
  if (!name || name === outfit.name) return;
  try {
    setEditingOutfitId(outfit._id);
    setDeleteError("");
    const { data } = await api.patch(`/api/outfits/${outfit._id}`, { name });
    updateSavedOutfit(data, outfit.name);
  } catch (error: any) {
    setDeleteError(error.response?.data?.message || "Unable to rename outfit");
  } finally {
    setEditingOutfitId("");
  }
};

const replaceOutfitImage = async (outfit: Outfit, file?: File) => {
  if (!outfit._id || !file) return;
  try {
    setEditingOutfitId(outfit._id);
    setDeleteError("");
    const image = await uploadToCloudinary(file);
    const { data } = await api.patch(`/api/outfits/${outfit._id}`, { image });
    updateSavedOutfit(data, outfit.name);
  } catch (error: any) {
    setDeleteError(error.response?.data?.message || "Unable to replace outfit image");
  } finally {
    setEditingOutfitId("");
  }
};



  const next = () => {
    setOrderData((prev: any) => ({
      ...prev,
      customerId,
      outfits: selected,
    }));

    router.push("/tailor/dashboard/orders/create/order-details");
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold text-black">Select Outfits</h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-10">
        {outfits.map((o) => {
          const isSelected = selected.some((selectedOutfit) => selectedOutfit._id === o._id);
          return (
            <div
              key={o.name}
              className={`relative h-48 w-48 border  overflow-hidden cursor-pointer flex items-center justify-center transition-transform ${
                isSelected
                  ? "ring-4 ring-brand-color scale-105"
                  : "hover:scale-105"
              }`}
              onClick={() => toggleOutfit(o)}
            >
              <WebpImage
                src={o.image}
                alt={o.name}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white font-semibold">
                {o.name}
              </div>
              {isSelected && (
                <Check
                  size={24}
                  className="absolute top-1 right-1 text-brand-color bg-white rounded-[2px] p-0.5"
                />
              )}
              {o._id && <div className="absolute bottom-2 right-2 z-10 flex gap-1.5">
                <button type="button" disabled={editingOutfitId === o._id} onClick={(event) => { event.stopPropagation(); renameOutfit(o); }} className="grid h-9 w-9 place-items-center rounded-[2px] border border-gray-300 bg-white text-gray-700 shadow-sm hover:border-brand-color hover:text-brand-color disabled:opacity-50" aria-label={`Rename ${o.name}`} title="Rename outfit"><Pencil size={15} /></button>
                <label onClick={(event) => event.stopPropagation()} className="grid h-9 w-9 cursor-pointer place-items-center rounded-[2px] border border-gray-300 bg-white text-gray-700 shadow-sm hover:border-brand-color hover:text-brand-color">
                  <ImagePlus size={16} />
                  <span className="sr-only">Replace {o.name} image</span>
                  <input type="file" accept="image/*" className="hidden" disabled={editingOutfitId === o._id} onChange={(event) => {
                    replaceOutfitImage(o, event.target.files?.[0]);
                    event.target.value = "";
                  }} />
                </label>
                <button type="button" disabled={deletingOutfitId === o._id} onClick={(event) => { event.stopPropagation(); deleteCustomOutfit(o); }} className="grid h-9 w-9 place-items-center rounded-[2px] border border-red-600 bg-white text-red-600 shadow-sm transition hover:bg-red-600 hover:text-white disabled:opacity-50" aria-label={`Delete ${o.name}`} title={`Delete ${o.name}`}><Trash2 size={16} /></button>
              </div>}
            </div>
          );
        })}
      </div>

      {deleteError && <p role="alert" className="mt-4 max-w-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{deleteError}</p>}

{/* Hidden file input */}
<input
  id="custom-image"
  type="file"
  accept="image/*"
  className="hidden"
  onChange={(e) => {
    const file = e.target.files?.[0] || null;
    setCustomImage(file);
    if (file) {
      setPreview(URL.createObjectURL(file));
    }
  }}
/>

<div className="mt-10 max-w-xl rounded-[2px] border bg-white p-5 shadow-sm">
  <h3 className="text-lg font-semibold text-gray-900 mb-4">
    Add Custom Outfit
  </h3>

  <div className="flex gap-4 items-start">
    {/* Clickable upload box */}
    <label
      htmlFor="custom-image"
      className="h-24 w-24 rounded-[2px] border-2 border-dashed border-emerald-400 flex items-center justify-center cursor-pointer hover:border-emerald-700 transition"
    >
      {preview ? (
        <WebpImage
          src={preview}
          alt="Preview"
          className="h-full w-full object-cover rounded-[2px]"
        />
      ) : (
        <span className="text-sm text-gray-500 text-center px-2">
          Upload Image
        </span>
      )}
    </label>

    {/* Name + Button */}
    <div className="flex-1 space-y-3">
      <input
        type="text"
        placeholder="Outfit name (e.g. Sherwani)"
        value={customName}
        onChange={(e) => setCustomName(e.target.value)}
        className="w-full border rounded-[2px] px-3 py-2  "
      />

      <button
        onClick={addCustomOutfit}
        disabled={uploading}
        className="w-full rounded-full bg-brand-color py-2 font-semibold text-white hover:bg-brand-color/80 transition disabled:opacity-60"
      >
        {uploading ? "Uploading..." : "Add Outfit"}
      </button>
    </div>
  </div>
</div>


      <div className="mt-6 space-y-3">
        {selected.map((item, i) => (
          <div
            key={i}
            className="flex justify-between items-center bg-white p-4 border rounded"
          >
            <span className="font-medium">{item.name}</span>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                className="border p-1 w-16"
                value={item.quantity}
                onChange={(e) => updateQty(i, Number(e.target.value))}
              />
              <button
                onClick={() => remove(i)}
                className=" px-4 py-2 text-sm text-red-600"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={next}
        className="mt-6 px-4 py-2 border border-brand-color text-brand-color rounded-full font-semibold hover:bg-brand-color hover:text-white transition"
      >
        Continue
      </button>
    </div>
  );
}
