import { Request, Response } from "express";
import mongoose from "mongoose";
import Payment from "../models/Payment";
import { getRevenueDateRange } from "../utils/revenueDateRange";

const asObjectId = (value: unknown) =>
  value instanceof mongoose.Types.ObjectId ? value : new mongoose.Types.ObjectId(String(value));

export const getRevenueSummary = async (req: Request, res: Response) => {
  try {
    const boutiqueId = asObjectId((req as any).boutiqueId);
    const { period, selectedValue, start, end } = getRevenueDateRange(req.query.period, req.query);

    const result = await Payment.aggregate([
      { $match: { boutique: boutiqueId, amount: { $gt: 0 }, date: { $gte: start, $lt: end } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$amount" },
          orders: { $addToSet: "$order" },
        },
      },
      {
        $project: {
          _id: 0,
          totalRevenue: 1,
          orderCount: {
            $size: {
              $filter: { input: "$orders", as: "orderId", cond: { $ne: ["$$orderId", null] } },
            },
          },
        },
      },
    ]);

    return res.json({
      totalRevenue: result[0]?.totalRevenue || 0,
      orderCount: result[0]?.orderCount || 0,
      period,
      selectedValue,
      startDate: start,
      endDate: end,
    });
  } catch {
    return res.status(500).json({ message: "Failed to fetch revenue data" });
  }
};

export const getDailyRevenue = async (req: Request, res: Response) => {
  try {
    const boutiqueId = asObjectId((req as any).boutiqueId);
    const { start, end } = getRevenueDateRange(req.query.period, req.query);

    const revenue = await Payment.aggregate([
      { $match: { boutique: boutiqueId, amount: { $gt: 0 }, date: { $gte: start, $lt: end } } },
      {
        $group: {
          _id: {
            date: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$date",
                timezone: "Asia/Kolkata",
              },
            },
          },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { "_id.date": 1 } },
    ]);

    return res.json(revenue);
  } catch {
    return res.status(500).json({ message: "Failed to fetch daily revenue" });
  }
};

export const getRevenueBreakdownByDate = async (req: Request, res: Response) => {
  try {
    const boutiqueId = asObjectId((req as any).boutiqueId);
    const dateParam = req.params.date;
    const date = Array.isArray(dateParam) ? dateParam[0] : dateParam;
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ message: "Date must use YYYY-MM-DD format" });
    }

    const { start, end } = getRevenueDateRange("daily", { date } as Request["query"]);
    const payments = await Payment.find({
      boutique: boutiqueId,
      amount: { $gt: 0 },
      date: { $gte: start, $lt: end },
    })
      .populate({ path: "order", select: "orderNumber items" })
      .sort({ date: 1 })
      .lean();

    const grouped = new Map<string, { orderNumber: string; totalAmount: number; outfits: number; date: Date }>();
    for (const payment of payments as any[]) {
      const order = payment.order;
      const key = order?._id ? String(order._id) : String(payment._id);
      const current = grouped.get(key);
      if (current) {
        current.totalAmount += Number(payment.amount) || 0;
      } else {
        grouped.set(key, {
          orderNumber: order?.orderNumber || "Direct payment",
          totalAmount: Number(payment.amount) || 0,
          outfits: Array.isArray(order?.items) ? order.items.length : 0,
          date: payment.date,
        });
      }
    }

    return res.json([...grouped.values()]);
  } catch {
    return res.status(500).json({ message: "Failed to fetch breakdown" });
  }
};
