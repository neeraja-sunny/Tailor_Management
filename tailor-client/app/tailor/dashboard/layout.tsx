"use client";

import Sidebar from "@/components/Sidebar";
import { OrderProvider } from "@/app/context/OrderContext";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-gray-50 pt-20">
      <Sidebar />

      <div className="flex flex-col w-screen flex-1">
        <main className="p-6 ">
          <OrderProvider>{children}</OrderProvider>
        </main>
      </div>
    </div>
  );
}
