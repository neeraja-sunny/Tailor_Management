"use client";
import { useOrder } from "@/app/context/OrderContext";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { uploadToCloudinary } from "@/lib/cloudinary";
import AudioRecorder from "@/components/AudioRecorder";
import api from "@/lib/axios";
import Link from "next/link";
import { ChevronLeft, Trash2, Upload } from "lucide-react";
import { useRef } from "react";
import WebpImage from "@/components/WebpImage";

interface CustomMeasurement {
  name: string;
  size: string;
  imageUrl?: String;
}

const DEFAULT_MEASUREMENT_CONFIG = {
  shoulder: {
    label: "Shoulder",
    image: "/measurements/shoulder.jpg",
    position: { top: "15%", left: "55%" },
  },
  chest: {
    label: "Chest",
    image: "/measurements/chest.jpg",
    position: { top: "22%", left: "55%" },
  },
  waist: {
    label: "Waist",
    image: "/measurements/waist.jpg",
    position: { top: "32%", left: "55%" },
  },
  hip: {
    label: "Hip",
    image: "/measurements/hip.jpg",
    position: { top: "40%", left: "55%" },
  },
  neck: {
    label: "Neck",
    image: "/measurements/neck.jpg",
    position: { top: "10%", left: "55%" },
  },
  sleeveLength: {
    label: "Sleeve Length",
    image: "/measurements/sleeve_length.jpg",
    position: { top: "28%", left: "30%" },
  },
  wrist: {
    label: "Wrist",
    image: "/measurements/wrist_circumference.jpg",
    position: { top: "45%", left: "25%" },
  },
  armhole: {
    label: "Armhole",
    image: "/measurements/arm_hole.jpg",
    position: { top: "15%", left: "30%" },
  },
  hipCircumference: {
    label: "Hip Circumference",
    image: "/measurements/hip_circumference.jpg",
    position: { top: "45%", left: "55%" },
  },
  kneeCircumference: {
    label: "Knee Circumference",
    image: "/measurements/knee_circumference.jpg",
    position: { top: "60%", left: "55%" },
  },
  fullLength: {
    label: "Full Length",
    image: "/measurements/full_length.webp",
    position: { top: "72%", left: "20%" },
  },
  topLength: {
    label: "Top Length",
    image: "/measurements/top_length_cropped.png",
    position: { top: "48%", left: "20%" },
  },
  bottomlength: {
    label: "Bottom Length",
    image: "/measurements/Bottomlength.jpg",
    position: { top: "75%", left: "55%" },
  },
  ankle: {
    label: "Ankle",
    image: "/measurements/ankle.jpg",
    position: { top: "87%", left: "60%" },
  },
  bust: { label: "Bust", image: "/measurements/chest.jpg", position: { top: "22%", left: "55%" } },
  underBust: { label: "Under Bust", image: "/measurements/chest.jpg", position: { top: "27%", left: "55%" } },
  thigh: { label: "Thigh", image: "/measurements/hip_circumference.jpg", position: { top: "49%", left: "55%" } },
  calf: { label: "Calf", image: "/measurements/knee_circumference.jpg", position: { top: "69%", left: "55%" } },
  crotchDepth: { label: "Crotch Depth", image: "/measurements/Crotch%20Depth.png", position: { top: "44%", left: "30%" } },
  inseam: { label: "Inseam", image: "/measurements/Bottomlength.jpg", position: { top: "65%", left: "30%" } },
  frontNeckDepth: { label: "Front Neck Depth", image: "/measurements/neck.jpg", position: { top: "13%", left: "55%" } },
  backNeckDepth: { label: "Back Neck Depth", image: "/measurements/neck.jpg", position: { top: "13%", left: "30%" } },
  flare: { label: "Flare", image: "/measurements/Bottomlength.jpg", position: { top: "84%", left: "45%" } },
};

type MeasurementKey = keyof typeof DEFAULT_MEASUREMENT_CONFIG;

const MEASUREMENT_TEMPLATES: Record<string, MeasurementKey[]> = {
  shirt: ["shoulder", "chest", "waist", "neck", "sleeveLength", "armhole", "wrist", "topLength"],
  kurtha: ["shoulder", "chest", "waist", "hip", "neck", "sleeveLength", "armhole", "wrist", "topLength"],
  kurta: ["shoulder", "chest", "waist", "hip", "neck", "sleeveLength", "armhole", "wrist", "topLength"],
  blouse: ["bust", "underBust", "waist", "shoulder", "armhole", "sleeveLength", "topLength", "frontNeckDepth", "backNeckDepth"],
  pant: ["waist", "hip", "thigh", "kneeCircumference", "calf", "ankle", "crotchDepth", "inseam", "bottomlength"],
  trouser: ["waist", "hip", "thigh", "kneeCircumference", "calf", "ankle", "crotchDepth", "inseam", "bottomlength"],
  churidar: ["waist", "hip", "thigh", "kneeCircumference", "ankle", "crotchDepth", "bottomlength"],
  coat: ["shoulder", "chest", "waist", "hip", "neck", "sleeveLength", "armhole", "wrist", "fullLength"],
  blazer: ["shoulder", "chest", "waist", "hip", "neck", "sleeveLength", "armhole", "wrist", "fullLength"],
  dress: ["bust", "waist", "hip", "shoulder", "armhole", "sleeveLength", "fullLength"],
  gown: ["bust", "waist", "hip", "shoulder", "armhole", "sleeveLength", "fullLength"],
  skirt: ["waist", "hip", "bottomlength", "flare"],
  lehenga: ["waist", "hip", "bottomlength", "flare"],
};

export default function OrderDetailsPage() {
  const router = useRouter();
  const { orderData, setOrderData, hydrated } = useOrder();

  const customImageInputRef = useRef<HTMLInputElement | null>(null);

  const [uploading, setUploading] = useState(false);
  const [showMeasurement, setShowMeasurement] = useState(false);
  const [showStitchOptions, setShowStitchOptions] = useState(false);
  const [activeOutfitIndex, setActiveOutfitIndex] = useState(0);
  const [prevOutfitIndex, setPrevOutfitIndex] = useState(0);

  const [uploadingaudio, setUploadingAudio] = useState(false);
  const [referenceError, setReferenceError] = useState("");

  const activeOutfit = orderData.outfits?.[activeOutfitIndex];

  const [form, setForm] = useState({
    chest: "",
    waist: "",
    hip: "",
    shoulder: "",
    neck: "",
    sleeveLength: "",
    wrist: "",
    armhole: "",
    hipCircumference: "",
    kneeCircumference: "",
    fullLength: "",
    topLength: "",
    bottomlength: "",
    ankle: "",
    bust: "",
    underBust: "",
    thigh: "",
    calf: "",
    crotchDepth: "",
    inseam: "",
    frontNeckDepth: "",
    backNeckDepth: "",
    flare: "",
  });

  const outfitTemplateName = Object.keys(MEASUREMENT_TEMPLATES).find((name) =>
    String(activeOutfit?.name || "").toLowerCase().includes(name)
  );
  const measurementKeys: MeasurementKey[] = outfitTemplateName
    ? MEASUREMENT_TEMPLATES[outfitTemplateName]
    : (Object.keys(DEFAULT_MEASUREMENT_CONFIG) as MeasurementKey[]);

  const [customMeasurements, setCustomMeasurements] = useState<CustomMeasurement[]>([]);
  const [newMeasurement, setNewMeasurement] = useState({
    name: "",
    size: "",
    image: null as File | null,
  });

  const [dailyOrderCount, setDailyOrderCount] = useState<number | null>(null);
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [orderLimit, setOrderLimit] = useState<number | null>(null);
  const [customerGender, setCustomerGender] = useState<"male" | "female" | "other">("other");

  const ORDER_LIMIT = 15;

  useEffect(() => {
    if (!orderData.customerId) {
      setCustomerGender("other");
      return;
    }

    let cancelled = false;
    api.get(`/api/customers/${orderData.customerId}`)
      .then(({ data }) => {
        if (cancelled) return;
        const gender = String(data?.gender || "other").toLowerCase();
        setCustomerGender(gender === "male" || gender === "female" ? gender : "other");
      })
      .catch(() => {
        if (!cancelled) setCustomerGender("other");
      });

    return () => {
      cancelled = true;
    };
  }, [orderData.customerId]);

  const measurementDemoImage =
    customerGender === "female"
      ? "/measurements/f-measure.png"
      : customerGender === "male"
        ? "/measurements/m-measure.png"
        : "/measurements/measuree.jpg";

  useEffect(() => {
    if (prevOutfitIndex !== activeOutfitIndex) {
      const payload = {
        defaults: {
          chest: form.chest || undefined,
          waist: form.waist || undefined,
          hip: form.hip || undefined,
          shoulder: form.shoulder || undefined,
          neck: form.neck || undefined,
          sleeveLength: form.sleeveLength || undefined,
          wrist: form.wrist || undefined,
          armhole: form.armhole || undefined,
          hipCircumference: form.hipCircumference || undefined,
          kneeCircumference: form.kneeCircumference || undefined,
          fullLength: form.fullLength || undefined,
          topLength: form.topLength || undefined,
          bottomlength: form.bottomlength || undefined,
          ankle: form.ankle || undefined,
          bust: form.bust || undefined,
          underBust: form.underBust || undefined,
          thigh: form.thigh || undefined,
          calf: form.calf || undefined,
          crotchDepth: form.crotchDepth || undefined,
          inseam: form.inseam || undefined,
          frontNeckDepth: form.frontNeckDepth || undefined,
          backNeckDepth: form.backNeckDepth || undefined,
          flare: form.flare || undefined,
        },
        custom: customMeasurements,
      };

      setOrderData((prev: any) => {
        const outfits = [...prev.outfits];
        outfits[prevOutfitIndex] = {
          ...outfits[prevOutfitIndex],
          measurements: payload,
        };
        return { ...prev, outfits };
      });

      setPrevOutfitIndex(activeOutfitIndex);
    }
  }, [activeOutfitIndex]);

  // 🔥 Load measurements when switching outfits
  useEffect(() => {
    const outfit = orderData.outfits[activeOutfitIndex];
    if (outfit?.measurements) {
      const defaults = outfit.measurements.defaults || {};
      setForm({
        chest: defaults.chest || "",
        waist: defaults.waist || "",
        hip: defaults.hip || "",
        shoulder: defaults.shoulder || "",
        neck: defaults.neck || "",
        sleeveLength: defaults.sleeveLength || "",
        wrist: defaults.wrist || "",
        armhole: defaults.armhole || "",
        hipCircumference: defaults.hipCircumference || "",
        kneeCircumference: defaults.kneeCircumference || "",
        fullLength: defaults.fullLength || "",
        topLength: defaults.topLength || "",
        bottomlength: defaults.bottomlength || "",
        ankle: defaults.ankle || "",
        bust: defaults.bust || "",
        underBust: defaults.underBust || "",
        thigh: defaults.thigh || "",
        calf: defaults.calf || "",
        crotchDepth: defaults.crotchDepth || "",
        inseam: defaults.inseam || "",
        frontNeckDepth: defaults.frontNeckDepth || "",
        backNeckDepth: defaults.backNeckDepth || "",
        flare: defaults.flare || "",
      });
      setCustomMeasurements(outfit.measurements.custom || []);
    } else {
      // Reset if no measurements exist
      setForm({
        chest: "",
        waist: "",
        hip: "",
        shoulder: "",
        neck: "",
        sleeveLength: "",
        wrist: "",
        armhole: "",
        hipCircumference: "",
        kneeCircumference: "",
        fullLength: "",
        topLength: "",
        bottomlength: "",
        ankle: "",
        bust: "",
        underBust: "",
        thigh: "",
        calf: "",
        crotchDepth: "",
        inseam: "",
        frontNeckDepth: "",
        backNeckDepth: "",
        flare: "",
      });
      setCustomMeasurements([]);
    }
  }, [activeOutfitIndex, orderData.outfits]);


const handleAudioRecorded = async (file: File) => {
  setUploadingAudio(true);
  try {
    const url = await uploadToCloudinary(file);
    setOrderData((prev: any) => {
      const outfits = [...prev.outfits];
      outfits[activeOutfitIndex] = {
        ...outfits[activeOutfitIndex],
        audioUrl: url, // ✅ SAVE INTO OUTFIT
      };
      return { ...prev, outfits };
    });
  } catch (err) {
    console.error("Audio upload failed", err);
  } finally {
    setUploadingAudio(false);
  }
};



  const handleDeliveryDateChange = async (date: string) => {
    console.log("Selected delivery date:", date);
    updateOutfit("deliveryDate", date);
    setOrderData((prev: any) => ({
      ...prev,
      forceDeliveryDate: false,
    }));

    try {
      const res = await api.get("/api/orders/count-by-date", {
        params: { date: date.split("T")[0] },
      });
      console.log("Order count response:", res.data);
      setDailyOrderCount(res.data.totalOrders);
      setOrderLimit(res.data.limit);
      if (res.data.exceeded) {
        setShowLimitModal(true);
      }
    } catch (err) {
      console.error("Failed to fetch order count", err);
    }
  };

  const acceptOverLimit = () => {
    setOrderData((prev: any) => ({
      ...prev,
      forceDeliveryDate: true,
    }));
    setShowLimitModal(false);
  };

  const addCustomMeasurement = async () => {
    if (!newMeasurement.name || !newMeasurement.size) return;

    let imageUrl: string | undefined;

    if (newMeasurement.image) {
      imageUrl = await uploadToCloudinary(newMeasurement.image);
    }

    setCustomMeasurements((prev) => [...prev, {
      name: newMeasurement.name,
      size: newMeasurement.size,
      imageUrl,
    },]);

    setNewMeasurement({ name: "", size: "", image: null });
    if (customImageInputRef.current) {
    customImageInputRef.current.value = "";
  }
  };

  if (!hydrated) {
    return <div className="p-8 text-sm text-gray-500">Loading order draft...</div>;
  }

  if (!activeOutfit) {
    return (
      <div className="mx-auto max-w-xl p-8">
        <div className="border border-gray-200 bg-white p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900">No outfit selected</h1>
          <p className="mt-2 text-sm text-gray-500">Choose at least one outfit before entering the order details.</p>
          <Link href="/tailor/dashboard/orders/create/select-outfits" className="mt-6 inline-flex rounded-[2px] border border-brand-color bg-brand-color px-5 py-2.5 text-sm font-semibold text-white hover:bg-transparent hover:text-brand-color">
            Select outfits
          </Link>
        </div>
      </div>
    );
  }

  const updateOutfit = (key: string, value: any) => {
    setOrderData((prev: any) => {
      const outfits = [...prev.outfits];
      outfits[activeOutfitIndex] = {
        ...outfits[activeOutfitIndex],
        [key]: value,
      };
      return { ...prev, outfits };
    });
  };

  const buildMeasurementPayload = () => {
    const defaultMeasurements = Object.entries(form)
      .filter(([_, value]) => value)
      .map(([key, value]) => ({
        name: key,
        size: value,
        type: "default",
      }));

    const custom = customMeasurements.map((m) => ({
      name: m.name,
      size: m.size,
      type: "custom",
    }));

    return [...defaultMeasurements, ...custom];
  };

  const next = () => {
    // Save current measurements before navigating
    const payload = {
      defaults: {
        chest: form.chest || undefined,
        waist: form.waist || undefined,
        hip: form.hip || undefined,
        shoulder: form.shoulder || undefined,
        neck: form.neck || undefined,
        sleeveLength: form.sleeveLength || undefined,
        wrist: form.wrist || undefined,
        armhole: form.armhole || undefined,
        hipCircumference: form.hipCircumference || undefined,
        kneeCircumference: form.kneeCircumference || undefined,
        fullLength: form.fullLength || undefined,
        topLength: form.topLength || undefined,
        bottomlength: form.bottomlength || undefined,
        ankle: form.ankle || undefined,
        bust: form.bust || undefined,
        underBust: form.underBust || undefined,
        thigh: form.thigh || undefined,
        calf: form.calf || undefined,
        crotchDepth: form.crotchDepth || undefined,
        inseam: form.inseam || undefined,
        frontNeckDepth: form.frontNeckDepth || undefined,
        backNeckDepth: form.backNeckDepth || undefined,
        flare: form.flare || undefined,
      },
      custom: customMeasurements,
    };

    setOrderData((prev: any) => {
      const outfits = [...prev.outfits];
      outfits[activeOutfitIndex] = {
        ...outfits[activeOutfitIndex],
        measurements: payload,
      };
      return { ...prev, outfits };
    });

    router.push("/tailor/dashboard/orders/create/summary");
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "referenceImages" | "audioUrl"
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (field === "audioUrl") setUploadingAudio(true);
    else setUploading(true);
    try {
      const uploadedMedia: { url: string; type: "image" | "video" }[] = [];
      for (const file of Array.from(files)) {
        const isVideo = file.type.startsWith("video/");
        if (field === "referenceImages" && isVideo && file.size >= 10 * 1024 * 1024) {
          throw new Error(`${file.name} must be smaller than 10 MB.`);
        }
        if (field === "referenceImages" && !file.type.startsWith("image/") && !isVideo) {
          throw new Error(`${file.name} is not a supported image or video.`);
        }
        const url = await uploadToCloudinary(file);
        uploadedMedia.push({ url, type: isVideo ? "video" : "image" });
      }

      setOrderData((prev: any) => {
        const outfits = [...prev.outfits];
        if (field === "audioUrl") {
          outfits[activeOutfitIndex].audioUrl = uploadedMedia[0]?.url;
        } else {
          const existing = (outfits[activeOutfitIndex].referenceImages || []).map((media: any) =>
            typeof media === "string" ? { url: media, type: "image" as const } : media
          );
          const knownUrls = new Set(existing.map((media: any) => media.url));
          outfits[activeOutfitIndex].referenceImages = [
            ...existing,
            ...uploadedMedia.filter((media) => !knownUrls.has(media.url)),
          ];
        }
        return { ...prev, outfits };
      });
      if (field === "referenceImages") setReferenceError("");
    } catch (err) {
      console.error("Upload failed:", err);
      if (field === "referenceImages") setReferenceError(err instanceof Error ? err.message : "Reference upload failed.");
    } finally {
      if (field === "audioUrl") setUploadingAudio(false);
      else setUploading(false);
      e.target.value = "";
    }
  };

  const removeReferenceImage = (mediaUrl: string) => {
    if (!window.confirm("Remove this reference media?")) return;
    setOrderData((prev: any) => {
      const outfits = [...prev.outfits];
      outfits[activeOutfitIndex] = {
        ...outfits[activeOutfitIndex],
        referenceImages: outfits[activeOutfitIndex].referenceImages.filter(
          (media: any) => (typeof media === "string" ? media : media.url) !== mediaUrl
        ),
      };
      return { ...prev, outfits };
    });
  };

  const createMeasurements = async (data: any) => {
    const res = await api.post("/api/measurements/create", data);
    return res.data;
  };

  const saveMeasurementsToOutfit = () => {
    const payload = {
      defaults: {
        chest: form.chest || undefined,
        waist: form.waist || undefined,
        hip: form.hip || undefined,
        shoulder: form.shoulder || undefined,
        neck: form.neck || undefined,
        sleeveLength: form.sleeveLength || undefined,
        wrist: form.wrist || undefined,
        armhole: form.armhole || undefined,
        hipCircumference: form.hipCircumference || undefined,
        kneeCircumference: form.kneeCircumference || undefined,
        fullLength: form.fullLength || undefined,
        topLength: form.topLength || undefined,
        bottomlength: form.bottomlength || undefined,
        ankle: form.ankle || undefined,
        bust: form.bust || undefined,
        underBust: form.underBust || undefined,
        thigh: form.thigh || undefined,
        calf: form.calf || undefined,
        crotchDepth: form.crotchDepth || undefined,
        inseam: form.inseam || undefined,
        frontNeckDepth: form.frontNeckDepth || undefined,
        backNeckDepth: form.backNeckDepth || undefined,
        flare: form.flare || undefined,
      },
      custom: customMeasurements,
    };

    setOrderData((prev: any) => {
      const outfits = [...prev.outfits];
      outfits[activeOutfitIndex] = {
        ...outfits[activeOutfitIndex],
        measurements: payload,
      };
      return { ...prev, outfits };
    });
  };

  const removeCustomMeasurement = (index: number) => {
    if (!window.confirm("Remove this custom measurement?")) return;
    setCustomMeasurements((prev) => prev.filter((_, i) => i !== index));
  };

  console.log(orderData, "ordreData in details");

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <Link
        href="/tailor/dashboard/orders/create"
        className="flex items-center gap-2 text-brand-color mb-4 font-semibold"
      >
        <ChevronLeft className="w-5 h-5" />
        Back to Outfits
      </Link>

      <h1 className="text-3xl font-bold mb-6">Order Details</h1>

      {/* Outfit Tabs */}
      <div className="flex gap-3 mb-6 flex-wrap">
        {orderData.outfits.map((o: any, i: number) => (
          <button
            key={i}
            onClick={() => setActiveOutfitIndex(i)}
            className={`px-6 py-2 rounded-[2px] border font-semibold mb-4 ${
              i === activeOutfitIndex
                ? "bg-brand-color text-white"
                : "bg-white"
            }`}
          >
            {o.name} {o.measurements?.defaults && Object.keys(o.measurements.defaults).some(k => o.measurements.defaults[k]) && " ✔"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="text-md font-semibold text-gray-600">
            Order Type
          </label>
          <select
            value={activeOutfit.type || ""}
            onChange={(e) => updateOutfit("type", e.target.value)}
            className="border p-2 mt-3 rounded-[2px] w-full hover:border-brand-color transition"
          >
            <option value="">Select Type</option>
            <option value="stitching">Stitching</option>
            <option value="alteration">Alteration</option>
          </select>
        </div>

        <div>
          <label className="text-md font-semibold text-gray-600">
            Inspiration URL
          </label>
          <input
            type="url"
            className="border p-2 rounded-[2px] hover:border-brand-color w-full mt-3"
            value={activeOutfit.inspirationLink || ""}
            onChange={(e) => updateOutfit("inspirationLink", e.target.value)}
          />
        </div>

        <div className="md:col-span-2">
          <label className="text-md font-semibold text-gray-600">
            Special Instructions
          </label>
          <textarea
            className="border p-2 rounded-[2px] hover:border-brand-color w-full mt-3"
            rows={4}
            value={activeOutfit.specialInstructions || ""}
            onChange={(e) =>
              updateOutfit("specialInstructions", e.target.value)
            }
          />
        </div>

        <div className="md:col-span-2 rounded-[2px] border border-brand-color bg-brand-color/5 p-4">
          <div className="mb-3">
            <h3 className="font-semibold text-gray-900">Audio instructions</h3>
            <p className="text-xs text-gray-500">Record a new note or upload an existing audio file.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <AudioRecorder onRecorded={handleAudioRecorded} />
            <label className="cursor-pointer rounded-[2px] border border-brand-color px-4 py-2 font-semibold text-brand-color transition hover:bg-brand-color hover:text-white">
              <Upload />
              Upload Audio
              <input type="file" accept="audio/*" className="hidden" onChange={(event) => handleFileUpload(event, "audioUrl")} />
            </label>
          </div>

          {uploadingaudio && <p className="mt-3 text-sm text-gray-500">Uploading audio...</p>}

          {activeOutfit.audioUrl && (
            <div className="mt-4 border-t border-brand-color/20 pt-4">
              <audio controls className="w-full"><source src={activeOutfit.audioUrl} /></audio>
              <button
                type="button"
                onClick={() => window.confirm("Remove this audio note?") && updateOutfit("audioUrl", undefined)}
                className="mt-2 rounded-[2px] border border-red-600 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-600 hover:text-white"
              >
                Remove audio
              </button>
            </div>
          )}
        </div>

      </div>

      <h3 className="font-semibold text-md text-gray-600 mt-4">
        Reference Media
      </h3>
      <label className="inline-block cursor-pointer">
        <div className="px-4 py-2 border border-brand-color rounded-[2px] bg-gray-50 hover:bg-gray-100 text-sm font-medium">
          + Add Images or Video
        </div>
        <input
          type="file"
          accept="image/*,video/mp4,video/webm,video/quicktime"
          multiple
          className="hidden"
          onChange={(e) => handleFileUpload(e, "referenceImages")}
        />
      </label>
      <p className="mt-2 text-xs text-gray-500">Reference videos must be smaller than 10 MB. Supported video formats: MP4, WebM, and MOV.</p>
      {referenceError && <p role="alert" className="mt-2 border border-red-200 bg-red-50 p-2 text-sm text-red-700">{referenceError}</p>}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
        {activeOutfit.referenceImages?.map((entry: any, index: number) => {
          const media = typeof entry === "string" ? { url: entry, type: "image" } : entry;
          return (
          <div
            key={media.url || index}
            className="relative w-32 h-[200px] overflow-hidden rounded-lg"
          >
            {media.type === "video" ? (
              <video src={media.url} controls preload="metadata" className="h-full w-full bg-black object-contain" />
            ) : (
              <WebpImage src={media.url} alt="reference" className="w-full h-full object-cover" />
            )}
            <button
              type="button"
              onClick={() => removeReferenceImage(media.url)}
              className="absolute top-1 right-1 bg-black/70 text-white rounded-full w-7 h-7 flex items-center justify-center text-sm group-hover:opacity-100 transition-transform hover:scale-105"
              aria-label="Remove image"
            >
              ✕
            </button>
          </div>
        )})}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="text-md font-semibold text-gray-600">
            Stitching Price
          </label>
          <input
            type="number"
            className="border p-2 rounded-[2px] hover:border-brand-color w-full mt-3"
            value={activeOutfit.stitchingPrice || ""}
            onChange={(e) =>
              updateOutfit("stitchingPrice", Number(e.target.value))
            }
          />
        </div>

        <div>
          <label className="text-md font-semibold text-gray-600">
            Additional Price
          </label>
          <input
            type="number"
            className="border p-2 rounded-[2px] hover:border-brand-color w-full mt-3"
            value={activeOutfit.additionalPrice || ""}
            onChange={(e) =>
              updateOutfit("additionalPrice", Number(e.target.value))
            }
          />
        </div>

        <div>
          <label className="text-md font-semibold text-gray-600">
            Trial Date and Time
          </label>
          <input
            type="datetime-local"
            step="900"
            className="border p-2 rounded-[2px] hover:border-brand-color w-full mt-3"
            value={activeOutfit.trialDate ?? ""}
            onChange={(e) => updateOutfit("trialDate", e.target.value)}
          />
        </div>

        <div>
          <label className="text-md font-semibold text-gray-600">
            Delivery Date and Time
          </label>
          <input
            type="datetime-local"
            step="900"
            className="border p-2 rounded-[2px] hover:border-brand-color w-full mt-3"
            value={activeOutfit.deliveryDate ?? ""}
            onChange={(e) => handleDeliveryDateChange(e.target.value)}
          />
          {dailyOrderCount !== null && orderLimit !== null && (
            <p
              className={`mt-2 ${
                dailyOrderCount >= orderLimit
                  ? "text-red-600/30 text-red-400 px-2 py-2 rounded-lg text-md font-semibold"
                  : "bg-yellow-500/30 text-yellow-700 px-2 py-2 rounded-lg text-md font-semibold"
              }`}
            >
              Total {dailyOrderCount} orders placed on this day. Maximum{" "}
              {orderLimit} orders allowed.
            </p>
          )}
        </div>
      </div>

      {showLimitModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-[2px] p-6 w-[400px] space-y-4">
            <h3 className="text-xl font-bold text-red-600 items-center justify-center flex">
              Delivery Limit Reached
            </h3>
            <p className="text-md font-semibold text-gray-700">
              Maximum <span className="text-red-600 text-lg font-bold">{orderLimit}</span> orders allowed per day. There are already {dailyOrderCount} orders scheduled for this
              date. 
              <br /> You can either continue or choose another date.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowLimitModal(false);
                  updateOutfit("deliveryDate", "");
                }}
                className="px-3 py-2 border border-brand-color text-md font-semibold rounded-[2px]"
              >
                Choose Another Date
              </button>
              <button
                onClick={acceptOverLimit}
                className="px-3 py-2 bg-brand-color text-white text-md font-semibold rounded-[2px]"
              >
                Continue Anyway
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="p-6 rounded-[2px] space-y-6">
        <h2 className="font-semibold text-xl">Measurements</h2>
        <p className="text-sm text-gray-500">
          {outfitTemplateName
            ? `Recommended measurements for ${activeOutfit?.name}. Add a custom measurement below if needed.`
            : "Complete measurement set for this custom outfit. Fill only the measurements you need."}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {measurementKeys.map((key) => {
            const config = DEFAULT_MEASUREMENT_CONFIG[key];
            return (
              <div
                key={key}
                className="flex items-center gap-4 border border-gray-300 p-3 rounded-[2px]"
              >
                <WebpImage
                  src={config.image}
                  alt={config.label}
                  className={`h-24 w-24 shrink-0 bg-white object-contain ${
                    key === "fullLength" || key === "topLength"
                      ? "border-4 border-white shadow-sm"
                      : ""
                  }`}
                />
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">
                    {config.label}
                  </label>
                  <input
                    type="number"
                    placeholder="cm"
                    value={form[key]}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    className="w-full border p-2 rounded-[2px]"
                  />
                </div>
              </div>
            );
          })}
        </div>

        <h2 className="font-semibold text-xl">Add Custom Measurement</h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            placeholder="Measurement name"
            value={newMeasurement.name}
            onChange={(e) =>
              setNewMeasurement({ ...newMeasurement, name: e.target.value })
            }
            className="border p-2 rounded-[2px]"
          />
          <input
            placeholder="Size (cm)"
            value={newMeasurement.size}
            onChange={(e) =>
              setNewMeasurement({ ...newMeasurement, size: e.target.value })
            }
            className="border p-2 rounded-[2px]"
          />
          <label className="border border-brand-color rounded-[2px] font-medium text-md p-2 flex items-center justify-center cursor-pointer bg-gray-50 hover:bg-gray-100">
            <input
            ref={customImageInputRef}
              type="file"
              className="hidden"
                onChange={(e) =>
                setNewMeasurement((prev) => ({
                ...prev,
                image: e.target.files?.[0] || null,
              }))
            }
            />
            + Upload Image
          </label>
        </div>

        {newMeasurement.image && (
          <div className="flex items-center gap-3 border p-3 rounded bg-gray-50 mt-3">
            <WebpImage
              src={URL.createObjectURL(newMeasurement.image)}
              className="w-24 h-24 rounded object-cover"
              alt="preview"
            />
            <div>
              <p className="font-medium">
                {newMeasurement.name || "Custom measurement"}
              </p>
              <p className="text-sm text-gray-600">{newMeasurement.size} cm</p>
            </div>
          </div>
        )}

        <button
          onClick={addCustomMeasurement}
          className="bg-brand-color text-white px-4 py-2 rounded-[2px] font-semibold mt-3"
        >
          Add Measurement
        </button>

        {customMeasurements.length > 0 && (
          <div className="space-y-2">
            {customMeasurements.map((m, i) => (
              <div key={i} className="flex items-center gap-3 p-2 rounded-[2px]">
                
                  <WebpImage
                    src={m.imageUrl as string}
                    className="w-24 h-24 rounded-[2px] object-cover"
                    alt={m.name}
                  />
              
                <p className="font-medium">
                  {m.name}: {m.size} cm
                </p>
                <button
                  type="button"
                  onClick={() => removeCustomMeasurement(i)}
                  className="text-red-500 hover:text-red-700 font-semibold"
                >
                  <Trash2 className="w-5 h-5 text-red-500 hover:text-red-700" />
                </button>
              </div>
            ))}
          </div>
        )}

        <h2 className="font-semibold text-xl text-center">
          Preview on Demo Image
        </h2>
        <p className="text-center text-sm text-gray-500">
          {customerGender === "other"
            ? "Neutral preview shown because the customer gender is not specified."
            : `${customerGender === "female" ? "Female" : "Male"} measurement preview selected from the customer profile.`}
        </p>

        <div className="relative mx-auto h-[620px] w-full max-w-[680px] overflow-hidden rounded-[2px] border border-gray-200 bg-white sm:h-[720px]">
          <WebpImage
            src={measurementDemoImage}
            alt="Demo Body"
            className="h-full w-full object-contain"
          />

          {measurementKeys.map((key) => {
            const config = DEFAULT_MEASUREMENT_CONFIG[key];
            if (!form[key]) return null;

            return (
              <div
                key={key}
                className="absolute flex items-center gap-2 bg-white/90 px-2 py-1 rounded shadow text-xs"
                style={{
                  top: config.position.top,
                  left: config.position.left,
                }}
              >
                <span className="font-medium text-md">
                  {config.label}: {form[key]} cm
                </span>
              </div>
            );
          })}

          {customMeasurements.map((m, i) => (
            <div
              key={i}
              className="absolute flex items-center gap-2 bg-white/90 px-2 py-1 rounded shadow text-xs"
              style={{ top: `${65 + i * 6}%`, left: "55%" }}
            >
              <span className="text-md font-semibold">
                {m.name}: {m.size} cm
              </span>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={next}
        className="px-4 py-2 bg-brand-color text-md font-medium text-white rounded-[2px]"
      >
        Continue to Summary
      </button>
    </div>
  );
}
