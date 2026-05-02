import { useGetAdminStats, getGetAdminStatsQueryKey } from "@workspace/api-client-react";
import { useAuthStore } from "@/stores/auth";
import { ShoppingBag, DollarSign, Clock, Users, Package, FolderOpen } from "lucide-react";

export default function AdminDashboard() {
  const { user } = useAuthStore();
  const { data: stats, isLoading } = useGetAdminStats({
    query: { enabled: user?.role === "admin", queryKey: getGetAdminStatsQueryKey() },
  });

  const cards = stats ? [
    { icon: ShoppingBag, label: "Orders Today", value: stats.totalOrdersToday ?? 0, color: "text-blue-500 bg-blue-500/10" },
    { icon: ShoppingBag, label: "Orders This Week", value: stats.totalOrdersWeek ?? 0, color: "text-purple-500 bg-purple-500/10" },
    { icon: DollarSign, label: "Revenue (Total)", value: `₹${(stats.revenueTotal || 0).toLocaleString()}`, color: "text-green-500 bg-green-500/10" },
    { icon: DollarSign, label: "Revenue (Month)", value: `₹${(stats.revenueMonth || 0).toLocaleString()}`, color: "text-emerald-500 bg-emerald-500/10" },
    { icon: Clock, label: "Pending Orders", value: stats.pendingOrders ?? 0, color: "text-yellow-500 bg-yellow-500/10" },
    { icon: Users, label: "New Users (Week)", value: stats.newUsersWeek ?? 0, color: "text-orange-500 bg-orange-500/10" },
    { icon: Package, label: "Total Products", value: stats.totalProducts ?? 0, color: "text-indigo-500 bg-indigo-500/10" },
    { icon: FolderOpen, label: "Categories", value: stats.totalCategories ?? 0, color: "text-pink-500 bg-pink-500/10" },
  ] : [];

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold mb-8">Dashboard</h1>
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <div key={i} className="h-28 bg-muted rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {cards.map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="bg-card border border-border rounded-xl p-6">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="text-2xl font-bold text-foreground mb-1">{value}</div>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
