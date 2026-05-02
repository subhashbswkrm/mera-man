import { Link } from "wouter";
import { useListOrders, getListOrdersQueryKey } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth";
import { Package, ChevronRight } from "lucide-react";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed: "bg-blue-100 text-blue-800 border-blue-200",
  in_progress: "bg-purple-100 text-purple-800 border-purple-200",
  completed: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
  refunded: "bg-gray-100 text-gray-800 border-gray-200",
};

export default function Orders() {
  const { isAuthenticated } = useAuthStore();
  const { data: orders, isLoading } = useListOrders({
    query: { enabled: isAuthenticated, queryKey: getListOrdersQueryKey() },
  });

  if (!isAuthenticated) return (
    <div className="text-center py-16">
      <p className="text-muted-foreground mb-4">Please sign in to view your orders.</p>
      <Button asChild><Link href="/auth/login">Sign In</Link></Button>
    </div>
  );

  if (isLoading) return (
    <div className="py-16 text-center">
      <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto" />
    </div>
  );

  const list = orders || [];

  if (list.length === 0) return (
    <div className="text-center py-16">
      <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-40" />
      <h2 className="font-serif text-2xl font-bold mb-3">No orders yet</h2>
      <p className="text-muted-foreground mb-6">Browse our decoration packages and book your first event!</p>
      <Button asChild><Link href="/events">Browse Packages</Link></Button>
    </div>
  );

  return (
    <div className="space-y-4">
      <h2 className="font-serif text-2xl font-bold">My Orders</h2>
      {list.map((order) => (
        <Link key={order.id} href={`/profile/orders/${order.id}`}>
          <div className="bg-card border border-border rounded-xl p-5 hover:border-primary/40 transition-colors cursor-pointer">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="font-mono text-sm font-bold text-foreground">#{order.orderNumber}</span>
                  <Badge className={`text-xs border ${STATUS_STYLES[order.status] || "bg-muted text-muted-foreground"}`}>
                    {order.status.replace("_", " ").toUpperCase()}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {(order.items ?? []).length} item{(order.items ?? []).length !== 1 ? "s" : ""} &bull;{" "}
                  {new Date(order.createdAt!).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </p>
                {order.eventDate && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Event: {new Date(order.eventDate).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-primary text-lg">₹{order.total.toLocaleString()}</span>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
