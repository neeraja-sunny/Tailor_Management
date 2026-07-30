// app/context/OrderContext.tsx
"use client";
import React, { createContext, useContext, useEffect, useState } from "react";

export interface OutfitItem {
  name: string;
  quantity: number;

  category?: string;
  type?: "stitching" | "alteration";

  stitchingPrice?: number;
  additionalPrice?: number;

  trialDate?: string;      
  deliveryDate?: string;   

  inspirationLink?: string;
  audioUrl?: string;
  referenceImages?: ReferenceMedia[];
  specialInstructions?: string;

    measurements?: {
    defaults: {
      chest?: string;
      waist?: string;
      hip?: string;
      shoulder?: string;
      neck?: string;
      sleeveLength?: string;
      wrist?: string;
      armhole?: string;
      hipCircumference?: string;
      kneeCircumference?: string;
      fullLength?: string;
      topLength?: string;
      bottomlength?: string;
      ankle?: string;
      bust?: string;
      underBust?: string;
      thigh?: string;
      calf?: string;
      crotchDepth?: string;
      inseam?: string;
      frontNeckDepth?: string;
      backNeckDepth?: string;
      flare?: string;
    };
    custom: CustomMeasurement[];
  };

  stitchOptions?: any;
}

export interface ReferenceMedia {
  url: string;
  type: "image" | "video";
  publicId?: string | null;
}

export interface CustomMeasurement {
  name: string;
  size: string;
  imageUrl?: string;
}


export interface OrderData {
  customerId: string;
  outfits: OutfitItem[];
  type: string; 
  category?: string;
  notes: string; 
  audioUrl: string;
  inspirationLink: string;
  referenceImages: string[]; 
  totalAmount: number;
  advanceGiven: number;
  balance: number;
  deliveryDate: string;
  trialDate: string;
  measurements: Record<string, any>;
  stitchOptions: Record<string, any>;
  forceDeliveryDate?: boolean; 
}

const defaultValue: OrderData = {
  customerId: "",
  outfits: [],
  type: "",
  category: "",
  notes: "",
  audioUrl: "",
  inspirationLink: "",
  referenceImages: [],
  totalAmount: 0,
  advanceGiven: 0,
  balance: 0,
  deliveryDate: "",
  trialDate: "",
  measurements: {},
  stitchOptions: {},
  forceDeliveryDate: false,
};

const ORDER_DRAFT_KEY = "tailorpro-order-draft";

const OrderContext = createContext<{
  orderData: OrderData;
  setOrderData: React.Dispatch<React.SetStateAction<OrderData>>;
  hydrated: boolean;
} | null>(null);

export const OrderProvider = ({ children }: { children: React.ReactNode }) => {
  const [orderData, setOrderData] = useState<OrderData>(defaultValue);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedDraft = sessionStorage.getItem(ORDER_DRAFT_KEY);
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft) as Partial<OrderData>;
        setOrderData({ ...defaultValue, ...parsed, outfits: Array.isArray(parsed.outfits) ? parsed.outfits : [] });
      }
    } catch {
      sessionStorage.removeItem(ORDER_DRAFT_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    sessionStorage.setItem(ORDER_DRAFT_KEY, JSON.stringify(orderData));
  }, [hydrated, orderData]);

  return <OrderContext.Provider value={{ orderData, setOrderData, hydrated }}>{children}</OrderContext.Provider>;
};

export const useOrder = () => {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error("useOrder must be used within OrderProvider");
  return ctx;
};
