"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/axios";
import { BadgeCheck, CircleDollarSign, CircleX, Search, Trash2, TriangleAlert, UsersRound, WalletCards, X } from "lucide-react";

const allowedFilters = new Set([
  "all", "active", "pending", "draft", "past_due", "upcoming", "pending_payment",
  "delivered", "cancelled", "no_advance", "partial_payment", "payment_overdue",
  "payment_due", "paid",
]);

const outfitStageStyle: Record<string, string> = {
  accepted: "bg-gray-100 text-gray-700",
  cutting: "bg-amber-50 text-amber-700",
  stitching: "bg-blue-50 text-blue-700",
  finishing: "bg-violet-50 text-violet-700",
  completed: "bg-emerald-50 text-emerald-700",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [filter, setFilter] = useState("active");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [deleteOrderId, setDeleteOrderId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [cancelOrderId, setCancelOrderId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);


  useEffect(() => {
    const timeout = window.setTimeout(() => {
      fetchOrders(search);
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    const nextFilter = new URLSearchParams(window.location.search).get("filter");
    if (nextFilter && allowedFilters.has(nextFilter)) setFilter(nextFilter);
  }, []);

  useEffect(() => {
    const refreshOrders = () => fetchOrders(search);
    window.addEventListener("pageshow", refreshOrders);
    window.addEventListener("focus", refreshOrders);
    return () => {
      window.removeEventListener("pageshow", refreshOrders);
      window.removeEventListener("focus", refreshOrders);
    };
  }, [search]);

  const handleDeleteOrder = async () => {
  if (!deleteOrderId) return;

  try {
    setDeleting(true);
    await api.delete(`/api/orders/${deleteOrderId}/delete`);
    setOrders((currentOrders) =>
      currentOrders.filter((order) => order._id !== deleteOrderId)
    );
    setDeleteOrderId(null);
  } catch (err) {
    console.error("Failed to delete order", err);
  } finally {
    setDeleting(false);
  }
};

  const handleCancelOrder = async () => {
    if (!cancelOrderId) return;
    try {
      setCancelling(true);
      await api.patch(`/api/orders/${cancelOrderId}/status`, { status: "cancelled" });
      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order._id === cancelOrderId ? { ...order, status: "cancelled" } : order
        )
      );
      setCancelOrderId(null);
      setFilter("cancelled");
    } catch (err) {
      console.error("Failed to cancel order", err);
    } finally {
      setCancelling(false);
    }
  };


const filterColors: any = {
  all: "text-brand-color border-brand-color",
  active: "text-brand-color border-brand-color",
  pending: "text-brand-color border-brand-color",
  draft: "text-brand-color border-brand-color",
  past_due: "text-brand-color border-brand-color",
  upcoming: "text-brand-color border-brand-color",
  pending_payment: "text-brand-color border-brand-color",
  delivered: "text-brand-color border-brand-color",
  cancelled: "text-brand-color border-brand-color",
};

const statusBadge: any = {
  active: "bg-emerald-100 text-emerald-700",
  draft: "bg-blue-100 text-blue-700",
  past_due: "bg-red-100 text-red-700",
  upcoming: "bg-purple-100 text-purple-700",
  pending_payment: "bg-orange-100 text-orange-700",
  delivered: "bg-yellow-100 text-yellow-700",
  cancelled: "bg-gray-200 text-gray-700",
}

const paymentFilters = [
  { key: "no_advance", label: "No Advance", icon: WalletCards, tone: "text-red-700 " },
  { key: "partial_payment", label: "Partial Payment", icon: CircleDollarSign, tone: "text-amber-700 " },
  { key: "payment_overdue", label: "Overdue After Delivery", icon: TriangleAlert, tone: "text-red-700 " },
  { key: "paid", label: "Paid in Full", icon: BadgeCheck, tone: "text-emerald-700 " },
];


const getItemDates = (order: any) =>
  (order.items || [])
    .map((i: any) => i.deliveryDate)
    .filter(Boolean)
    .map((d: string) => new Date(d));

const hasPastDueItem = (order: any, today: Date) =>
  getItemDates(order).some((d: any) => d < today);

const hasUpcomingItem = (order: any, today: Date) =>
  getItemDates(order).some((d: any) => d > today);


  const fetchOrders = async (query = search) => {
    try {
      setLoading(true);
      const res = await api.get("/api/orders/all", {
        params: { q: query || undefined, limit: query ? 200 : 50 },
      });
      setOrders(res.data.orders || []);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await api.patch(`/api/orders/${id}/status`, { status });
      fetchOrders();
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const today = new Date();

  const filteredOrders = orders.filter((o) => {

    if (filter === "all") return o.status !== "cancelled";
    if (filter === "pending") return o.status !== "delivered" && o.status !== "cancelled";
    if (filter === "payment_due") return (o.balanceDue || 0) > 0 && o.status !== "cancelled";
    if (filter === "no_advance") return (o.totalAmount || 0) > 0 && (o.advanceGiven || 0) === 0 && (o.balanceDue || 0) > 0 && o.status !== "cancelled";
    if (filter === "partial_payment") return (o.advanceGiven || 0) > 0 && (o.balanceDue || 0) > 0 && o.status !== "cancelled";
    if (filter === "payment_overdue") return o.status === "delivered" && (o.balanceDue || 0) > 0;
    if (filter === "paid") return (o.totalAmount || 0) > 0 && (o.balanceDue || 0) === 0 && o.status !== "cancelled";

    if (filter === "active") return o.status === "active";
    if (filter === "draft") return o.status === "draft";
    if (filter === "past_due") return (hasPastDueItem(o, today) && o.status !== "delivered" && o.status !== "cancelled");
    if (filter === "upcoming") return ( hasUpcomingItem(o, today) && o.status === "active");
    if (filter === "pending_payment") return (o.balanceDue || 0) > 0 && o.status === "delivered";
    if (filter === "delivered") return o.status === "delivered" && o.balanceDue == 0;
    if (filter === "cancelled") return o.status === "cancelled";
  
  return true;

  });

  const paymentCounts = {
    no_advance: orders.filter((o) => (o.totalAmount || 0) > 0 && (o.advanceGiven || 0) === 0 && (o.balanceDue || 0) > 0 && o.status !== "cancelled").length,
    partial_payment: orders.filter((o) => (o.advanceGiven || 0) > 0 && (o.balanceDue || 0) > 0 && o.status !== "cancelled").length,
    payment_overdue: orders.filter((o) => o.status === "delivered" && (o.balanceDue || 0) > 0).length,
    paid: orders.filter((o) => (o.totalAmount || 0) > 0 && (o.balanceDue || 0) === 0 && o.status !== "cancelled").length,
  };

  const paymentLabel = (order: any) => {
    if ((order.balanceDue || 0) === 0) return { text: "Paid in full", style: "bg-emerald-50 text-emerald-700" };
    if (order.status === "delivered") return { text: "Payment overdue", style: "bg-red-50 text-red-700" };
    if ((order.advanceGiven || 0) === 0) return { text: "No advance", style: "bg-red-50 text-red-700" };
    return { text: "Balance due", style: "bg-amber-50 text-amber-700" };
  };

  return (
    <div className="orders-list-page p-4 sm:p-6 lg:p-8 space-y-8">

      <div className="flex justify-center sm:justify-end">
        <Link
          href="/tailor/dashboard/customers"
          className="px-5 sm:px-6 py-3 sm:py-4 bg-brand-color text-white font-semibold rounded-[4px] border border-brand-color hover:bg-brand-color/0 hover:text-brand-color transition text-sm sm:text-base"
        >
         Create New Order
        </Link>
      </div>

      <label className="relative block max-w-xl">
        <Search size={18} className="pointer-events-none absolute left-3 top-3.5 text-gray-400" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search order number or customer name"
          className="h-11 w-full rounded-[4px] border border-gray-300 bg-white pl-10 pr-3 text-sm outline-none focus:border-brand-color focus:ring-2 focus:ring-brand-color/0"
        />
      </label>

      <section className="grid grid-cols-2 border rounded-[4px] border-gray-200 bg-white lg:grid-cols-4">
        {paymentFilters.map(({ key, label, icon: Icon, tone }) => (
          <button
            type="button"
            key={key}
            onClick={() => setFilter(key)}
            className={`flex min-h-20 items-center gap-3  border-b border-r border-gray-200 p-4 text-left hover:bg-gray-50 lg:border-b-0 ${filter === key ? "ring-2 ring-inset ring-gray-900" : ""}`}
          >
            <span className={`grid h-10 w-10 shrink-0 place-items-center ${tone}`}><Icon size={25} /></span>
            <span>
              <strong className="block text-xl text-gray-900">{paymentCounts[key as keyof typeof paymentCounts]}</strong>
              <span className="text-xs font-medium text-gray-500">{label}</span>
            </span>
          </button>
        ))}
      </section>

      <div className="flex gap-4 sm:gap-6 overflow-x-auto pb-2 scrollbar-hide">
        {["all", "active", "pending", "draft", "past_due", "upcoming", "delivered", "cancelled"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`pb-2 text-sm sm:text-lg font-medium whitespace-nowrap transition-all 
            ${filter === f ? `${filterColors[f]} border-b-2` : `text-gray-500 hover:text-black`}`}
          >
            {f.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
          </button>
        ))}
      </div>

      <div className="flex items-center">
        <p className="text-sm font-semibold text-gray-500">{filteredOrders.length} orders</p>
      </div>

      {/* <div className="flex  items-center justify-between"><p className="text-sm rounded-[2px] font-semibold text-gray-500">{filteredOrders.length} orders</p><div className="flex border border-gray-300 bg-white p-1"><button onClick={() => setView("table")} className={`grid h-9 w-10 place-items-center rounded-[2px] transition-colors ${view === "table" ? "bg-brand-color text-white" : "text-gray-500 hover:bg-gray-100 hover:text-brand-color"}`} aria-label="Table view"><List size={18} /></button><button onClick={() => setView("cards")} className={`grid h-9 w-10 place-items-center rounded-[2px] transition-colors ${view === "cards" ? "bg-brand-color text-white" : "text-gray-500 hover:bg-gray-100 hover:text-brand-color"}`} aria-label="Card view"><LayoutGrid size={18} /></button></div></div> */}

      {/* {view === "table" && !loading && <div className="overflow-x-auto border rounded-[2px] border-gray-200 bg-white"><table className="min-w-[950px] w-full text-left text-sm"><thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Outfits</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Paid</th><th className="px-4 py-3">Balance</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-gray-100">{filteredOrders.map((order) => <tr key={order._id} className="hover:bg-gray-50"><td className="px-4 py-4 font-bold text-gray-900">#{order.orderNumber}</td><td className="px-4 py-4 font-medium">{order.customer?.name || "—"}</td><td className="px-4 py-4">{order.items?.length || 0}</td><td className="px-4 py-4">₹{order.totalAmount || 0}</td><td className="px-4 py-4 text-emerald-700">₹{order.advanceGiven || 0}</td><td className="px-4 py-4 font-semibold text-amber-700">₹{order.balanceDue || 0}</td><td className="px-4 py-4"><span className={`px-2 py-1 text-xs font-semibold capitalize ${statusBadge[order.status] || "bg-gray-100 text-gray-700"}`}>{order.status?.replace("_", " ")}</span></td><td className="px-4 py-4"><div className="flex justify-end gap-2"><Link href={`/tailor/dashboard/orders/${order._id}`} className="border hover:bg-brand-color/0 text-white rounded-[2px] text-brand-color bg-brand-color border-brand-color hover:text-brand-color px-3 py-2 font-semibold">View</Link><Link href={`/tailor/dashboard/orders/${order._id}#assign-work`} className="inline-flex items-center rounded-[2px] gap-1.5 bg-brand-color hover:bg-brand-color/0 border border-brand-color hover:text-brand-color px-3 py-2 font-semibold text-white"><UsersRound size={15} />Assign staff</Link></div></td></tr>)}</tbody></table></div>} */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3 2xl:grid-cols-4">

        {loading && <p className="text-gray-500">Loading orders...</p>}

        {!loading &&
          filteredOrders.map((order) => (
            <div
              key={order._id}
              className="relative bg-white border rounded-[2px]  p-4 sm:p-5 shadow hover:shadow-lg transition"
            >
              <button
                onClick={() => setDeleteOrderId(order._id)}
                className="absolute top-3 right-3 text-red-500 hover:text-red-700"
              >
                <Trash2 size={18} />
              </button>

              <span
                className={`absolute top-3 left-3 px-3 py-1 text-xs font-semibold rounded-[2px] capitalize
                ${statusBadge[order.status]}`}
              >
                {order.status.replace("_", " ")}
              </span>

              <p className="text-center mt-5 text-xs sm:text-sm text-gray-500 mb-1">
                Order No: {order.orderNumber}
              </p>

              <h3 className="text-center font-semibold text-base sm:text-lg text-gray-800">
                {order.customer?.name || "—"}
              </h3>

              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                {(order.items || []).map((item: any) => (
                  <span key={item._id} title={`${item.name || "Outfit"}: ${item.status || "accepted"}`} className={`rounded-[2px] px-2 py-1 text-[10px] font-bold capitalize ${outfitStageStyle[item.status || "accepted"] || outfitStageStyle.accepted}`}>
                    {item.name || "Outfit"} · {(item.status || "accepted").replace("_", " ")}
                  </span>
                ))}
              </div>

              <div className="mt-4 space-y-2 text-sm text-gray-700">
                <div className="flex justify-between">
                  <span>Total</span>
                  <span className="font-semibold">₹{order.totalAmount ?? 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>Advance</span>
                  <span className="font-semibold">₹{order.advanceGiven ?? 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>Balance</span>
                  <span className="font-semibold">₹{order.balanceDue ?? 0}</span>
                </div>
                {order.status !== "cancelled" && (
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold ${paymentLabel(order).style}`}>
                    {paymentLabel(order).text}
                  </span>
                )}
              </div>

              <div className="mt-5 flex flex-col gap-2">
                <Link
                  href={`/tailor/dashboard/orders/${order._id}`}
                  className="w-full text-center py-2 rounded-[4px] bg-brand-color text-white text-sm font-medium hover:bg-brand-color/0 hover:text-brand-color border border-brand-color transition"
                >
                  View Order Details
                </Link>

                <Link href={`/tailor/dashboard/orders/${order._id}#assign-work`} className="flex w-full items-center justify-center gap-2 border rounded-[4px] border-brand-color hover:bg-brand-color/10  py-2 text-sm font-semibold text-brand-color"><UsersRound size={16} />Assign Staff</Link>

                <Link
                  href={`/tailor/dashboard/orders/${order._id}/item/${order.items?.[0]?._id}`}
                  className="w-full text-center py-2 rounded-[4px] border border-brand-color text-brand-color  text-sm font-medium hover:bg-brand-color/10"
                >
                  View Outfit Details
                </Link>

                {order.status !== "delivered" && order.status !== "cancelled" && (
                  <button
                    type="button"
                    onClick={() => setCancelOrderId(order._id)}
                    className="flex w-full items-center justify-center gap-2 border rounded-[4px] border-gray-300 py-2 text-sm font-medium text-gray-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                  >
                    <CircleX size={16} />
                    Cancel Order
                  </button>
                )}
              </div>
            </div>
          ))}

        {!loading && filteredOrders.length === 0 && (
          <p className="text-gray-600 font-semibold">No orders found.</p>
        )}
      </div>

      {deleteOrderId && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-xl p-5 sm:p-6 w-[92%] max-w-md shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800">Delete Order?</h2>
              <button
                onClick={() => setDeleteOrderId(null)}
                aria-label="Close delete confirmation"
              >
                <X />
              </button>
            </div>

            <p className="text-gray-600 mb-6">
              This removes the order from normal lists. Its record remains archived.
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteOrderId(null)}
                className="px-5 py-3 sm:px-4 sm:py-2 rounded-full border"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteOrder}
                disabled={deleting}
                className="px-5 py-3 sm:px-4 sm:py-2 rounded-full bg-red-600 text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {cancelOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-[92%] max-w-md bg-white p-6 shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">Cancel Order?</h2>
              <button onClick={() => setCancelOrderId(null)} aria-label="Close cancellation confirmation"><X /></button>
            </div>
            <p className="mb-6 text-gray-600">The order will move to the Cancelled list and its details will remain available.</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setCancelOrderId(null)} className="border px-4 py-2">Keep Order</button>
              <button onClick={handleCancelOrder} disabled={cancelling} className="bg-red-600 px-4 py-2 text-white hover:bg-red-700 disabled:opacity-60">
                {cancelling ? "Cancelling..." : "Cancel Order"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
//     <div className="p-6 space-y-10">

//     <div className="flex justify-end">
//       <Link
//         href="/tailor/dashboard/customers"
//         className="px-6 py-4 bg-blue-400 text-black font-semibold rounded-full border border-blue-700 hover:bg-blue-500 transition inline-block"
//       >
//       Create New Order
//       </Link>
//     </div>

//     <div className="flex gap-8 pb-2">
//         {["active", "draft", "past_due", "upcoming", "pending_payment", "delivered"].map((f) => (
//           <button
//             key={f}
//             onClick={() => setFilter(f)}
//             className={`pb-2 text-lg font-medium transition-all 
//             ${filter === f ? `${filterColors[f]} border-b-2` : `${filterColors[f]} text-gray-500 hover:text-black`}`}>
//             {f.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
//           </button>
//         ))}
//       </div>

//      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

//         {loading && <p className="text-gray-500">Loading orders...</p>}

//         {!loading &&
//           filteredOrders.map((order) => (
//   <div
//     key={order._id}
//     className="relative bg-white border rounded-xl p-5 shadow hover:shadow-lg transition"
//   >

//     <button
//   onClick={() => setDeleteOrderId(order._id)}
//   className="absolute top-3 right-3 text-red-500 hover:text-red-700"
// >
//   <Trash2 size={18} />
// </button>

// {deleteOrderId && (
//   <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
//     <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-lg">
//       <div className="flex justify-between items-center mb-4">
//         <h2 className="text-lg font-semibold text-gray-800">
//           Delete Order?
//         </h2>
//         <button onClick={() => setDeleteOrderId(null)}>
//           <X />
//         </button>
//       </div>

//       <p className="text-gray-600 mb-6">
//         Are you sure you want to delete this order?  
//         This action cannot be undone.
//       </p>

//       <div className="flex justify-end gap-3">
//         <button
//           onClick={() => setDeleteOrderId(null)}
//           className="px-4 py-2 rounded-full border"
//         >
//           Cancel
//         </button>

//         <button
//           onClick={handleDeleteOrder}
//           disabled={deleting}
//           className="px-4 py-2 rounded-full bg-red-600 text-white hover:bg-red-700"
//         >
//           {deleting ? "Deleting..." : "Delete"}
//         </button>
//       </div>
//     </div>
//   </div>
// )}

//     <span
//       className={`absolute top-3 left-3 px-3 py-1 text-xs font-semibold rounded-full capitalize
//       ${statusBadge[order.status]}`}
//     >
//       {order.status.replace('_', ' ')}
//     </span>

//     <p className="text-center text-sm text-gray-500 mb-1">
//       Order No: {order.orderNumber}
//     </p>

//     <h3 className="text-center font-semibold text-lg text-gray-800">
//       {order.customer?.name || '—'}
//     </h3>

//     <div className="mt-4 space-y-2 text-sm text-gray-700">
     

//       <div className="flex justify-between">
//         <span>Total</span>
//         <span className="font-semibold">₹{order.totalAmount ?? 0}</span>
//       </div>
//     </div>

//     <div className="mt-6 flex flex-col gap-2">
//       <Link
//         href={`/tailor/dashboard/orders/${order._id}`}
//         className="w-full text-center py-2 rounded-full bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700"
//       >
//         View Order Details
//       </Link>

//       <Link
//         href={`/tailor/dashboard/orders/${order._id}/item/${order.items?.[0]?._id}`}
//         className="w-full text-center py-2 rounded-full border border-emerald-600 text-emerald-600 text-sm font-medium hover:bg-emerald-50"
//       >
//         View Outfit Details
//       </Link>
//     </div>
//   </div>
// ))}


//         {!loading && filteredOrders.length === 0 && <p className="text-gray-600 font-semibold">No orders found.</p>}
//       </div>
//     </div>
//   );
// }
