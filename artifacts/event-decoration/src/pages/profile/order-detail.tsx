import { useParams, Link } from "wouter";
import { useGetOrder, getGetOrderQueryKey, useCancelOrder, getListOrdersQueryKey } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronRight, Check, Clock } from "lucide-react";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed: "bg-blue-100 text-blue-800 border-blue-200",
  in_progress: "bg-purple-100 text-purple-800 border-purple-200",
  completed: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
  refunded: "bg-gray-100 text-gray-800 border-gray-200",
};

const TRACKING_STEPS = ["pending", "confirmed", "in_progress", "completed"];

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: order, isLoading } = useGetOrder(id, {
    query: { enabled: !!id, queryKey: getGetOrderQueryKey(id) },
  });
  const cancel = useCancelOrder();

  const handleCancel = () => {
    cancel.mutate({ id }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetOrderQueryKey(id) });
        qc.invalidateQueries({ queryKey: getListOrdersQueryKey() });
        toast({ title: "Order cancelled" });
      },
      onError: () => toast({ title: "Cannot cancel this order", variant: "destructive" }),
    });
  };

  if (isLoading) return (
    <div className="py-16 text-center">
      <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto" />
    </div>
  );
  if (!order) return <div className="py-16 text-center"><p className="text-muted-foreground">Order not found.</p></div>;

  const canCancel = ["pending", "confirmed"].includes(order.status);
  const currentStepIdx = TRACKING_STEPS.indexOf(order.status);
  const items = order.items ?? [];
  const subtotal = order.subtotal ?? 0;
  const discount = order.discount ?? 0;

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
            <Link href="/profile/orders" className="hover:text-primary transition-colors">Orders</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-foreground">#{order.orderNumber}</span>
          </nav>
          <h2 className="font-serif text-2xl font-bold">Order #{order.orderNumber}</h2>
          <p className="text-muted-foreground text-sm mt-1">
            Placed on {new Date(order.createdAt!).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge className={`border ${STATUS_STYLES[order.status] || ""}`}>
            {order.status.replace("_", " ").toUpperCase()}
          </Badge>
          {canCancel && (
            <Button variant="outline" size="sm" onClick={handleCancel} disabled={cancel.isPending} className="text-destructive border-destructive/30 hover:bg-destructive/5">
              Cancel Order
            </Button>
          )}
        </div>
      </div>

      {order.status !== "cancelled" && order.status !== "refunded" && (
        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="font-medium mb-6">Order Timeline</h3>
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 right-0 h-0.5 bg-muted top-4 z-0" />
            {TRACKING_STEPS.map((step, i) => {
              const done = i <= currentStepIdx;
              const current = i === currentStepIdx;
              return (
                <div key={step} className="flex flex-col items-center gap-2 flex-1 relative z-10">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'} ${current ? 'ring-4 ring-primary/20' : ''}`}>
                    {done && i < currentStepIdx ? <Check className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                  </div>
                  <span className={`text-xs text-center capitalize ${done ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
                    {step.replace("_", " ")}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="bg-card border border-border rounded-xl divide-y divide-border">
        <div className="p-5 font-medium">Order Items</div>
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-4 p-5">
            <div className="w-16 h-12 rounded-lg overflow-hidden bg-muted flex-none">
              {item.productImage
                ? <img src={item.productImage} alt={item.productName ?? ""} className="w-full h-full object-cover" />
                : <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20" />}
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">{item.productName}</p>
              <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
            </div>
            <span className="font-bold text-sm">₹{item.subtotal.toLocaleString()}</span>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-6 space-y-3">
        <h3 className="font-medium mb-4">Payment Summary</h3>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <span>₹{subtotal.toLocaleString()}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-sm text-green-600">
            <span>Discount</span>
            <span>-₹{discount.toLocaleString()}</span>
          </div>
        )}
        <div className="border-t border-border pt-3 flex justify-between font-bold text-lg">
          <span>Total</span>
          <span className="text-primary">₹{order.total.toLocaleString()}</span>
        </div>
      </div>

      {order.eventDate && (
        <div className="bg-primary/5 border border-primary/10 rounded-xl p-5">
          <p className="text-sm text-muted-foreground mb-1">Scheduled Event Date</p>
          <p className="font-serif text-xl font-bold text-primary">
            {new Date(order.eventDate).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
      )}
    </div>
  );
}
