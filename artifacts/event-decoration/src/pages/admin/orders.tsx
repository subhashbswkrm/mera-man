import { useState } from "react";
import {
  useAdminListOrders, useAdminUpdateOrderStatus,
  getAdminListOrdersQueryKey, UpdateOrderStatusBodyStatus,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuthStore } from "@/stores/auth";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed: "bg-blue-100 text-blue-800 border-blue-200",
  in_progress: "bg-purple-100 text-purple-800 border-purple-200",
  completed: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
  refunded: "bg-gray-100 text-gray-800 border-gray-200",
};

const STATUSES = Object.values(UpdateOrderStatusBodyStatus);

export default function AdminOrders() {
  const { user } = useAuthStore();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [filterStatus, setFilterStatus] = useState<string | undefined>(undefined);

  const { data, isLoading } = useAdminListOrders(
    { status: filterStatus },
    {
      query: {
        enabled: user?.role === "admin",
        queryKey: getAdminListOrdersQueryKey({ status: filterStatus }),
      },
    }
  );
  const updateStatus = useAdminUpdateOrderStatus();

  const handleStatusChange = (id: string, status: string) => {
    updateStatus.mutate(
      { id, data: { status: status as UpdateOrderStatusBodyStatus } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getAdminListOrdersQueryKey({}) });
          toast({ title: "Order status updated" });
        },
      }
    );
  };

  const orders = data?.orders || [];

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-serif text-3xl font-bold">Orders</h1>
        <Select value={filterStatus || "all"} onValueChange={(v) => setFilterStatus(v === "all" ? undefined : v)}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Orders</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>{s.replace("_", " ")}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full">
            <thead className="border-b border-border">
              <tr>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Order #</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Date</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Items</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Total</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center p-12 text-muted-foreground">No orders found</td>
                </tr>
              ) : orders.map((order) => (
                <tr key={order.id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-4 font-mono text-sm font-bold">#{order.orderNumber}</td>
                  <td className="p-4 text-sm text-muted-foreground">
                    {new Date(order.createdAt!).toLocaleDateString("en-IN")}
                  </td>
                  <td className="p-4 text-sm">
                    {(order.items ?? []).length} item{(order.items ?? []).length !== 1 ? "s" : ""}
                  </td>
                  <td className="p-4 font-bold text-primary">₹{order.total.toLocaleString()}</td>
                  <td className="p-4">
                    <Badge className={`text-xs border ${STATUS_STYLES[order.status] || ""}`}>
                      {order.status.replace("_", " ")}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <Select
                      value={order.status}
                      onValueChange={(v) => handleStatusChange(order.id, v)}
                    >
                      <SelectTrigger className="w-36 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUSES.map((s) => (
                          <SelectItem key={s} value={s} className="text-xs">{s.replace("_", " ")}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
