import { Link, useLocation } from "wouter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  useGetCart, useUpdateCartItem, useRemoveFromCart, useClearCart,
  useValidateCoupon, getGetCartQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuthStore } from "@/stores/auth";
import { Minus, Plus, Trash2, ShoppingBag, Tag } from "lucide-react";

export default function Cart() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const qc = useQueryClient();
  const { isAuthenticated } = useAuthStore();
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState("");

  const { data: cart, isLoading } = useGetCart({
    query: { enabled: isAuthenticated, queryKey: getGetCartQueryKey() },
  });
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveFromCart();
  const clearCart = useClearCart();
  const validateCoupon = useValidateCoupon();

  const invalidate = () => qc.invalidateQueries({ queryKey: getGetCartQueryKey() });

  const handleQty = (productId: string, qty: number) => {
    if (qty < 1) return;
    updateItem.mutate({ productId, data: { quantity: qty } }, { onSuccess: invalidate });
  };

  const handleRemove = (productId: string, name: string) => {
    removeItem.mutate({ productId }, {
      onSuccess: () => { invalidate(); toast({ title: `${name} removed from cart` }); },
    });
  };

  const handleApplyCoupon = () => {
    if (!couponCode.trim()) return;
    validateCoupon.mutate({ data: { code: couponCode, orderAmount: cart?.subtotal || 0 } }, {
      onSuccess: (data) => {
        if (data.valid) {
          setCouponDiscount(data.discountAmount || 0);
          setCouponMsg(data.message || "Coupon applied!");
          toast({ title: "Coupon applied!", description: data.message || "" });
        } else {
          setCouponDiscount(0);
          setCouponMsg(data.message || "Invalid coupon");
          toast({ title: "Invalid coupon", description: data.message, variant: "destructive" });
        }
      },
    });
  };

  if (!isAuthenticated) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <ShoppingBag className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="font-serif text-2xl font-bold mb-3">Please sign in</h2>
        <p className="text-muted-foreground mb-6">You need to be signed in to view your cart.</p>
        <Button asChild><Link href="/auth/login">Sign In</Link></Button>
      </div>
    </div>
  );

  if (isLoading) return (
    <div className="container mx-auto px-4 py-16 text-center">
      <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto" />
    </div>
  );

  const items = cart?.items || [];
  const subtotal = cart?.subtotal || 0;
  const finalTotal = Math.max(0, subtotal - couponDiscount);

  if (items.length === 0) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <ShoppingBag className="w-20 h-20 text-muted-foreground mx-auto mb-6" />
        <h2 className="font-serif text-3xl font-bold mb-3">Your cart is empty</h2>
        <p className="text-muted-foreground mb-8">Explore our beautiful decoration packages and start planning your event!</p>
        <Button asChild size="lg"><Link href="/events">Browse Packages</Link></Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-serif text-3xl font-bold">Your Cart</h1>
          <Button variant="ghost" size="sm" onClick={() => clearCart.mutate(undefined, { onSuccess: invalidate })} className="text-destructive">
            Clear All
          </Button>
        </div>

        <div className="grid lg:grid-cols-[1fr_380px] gap-8">
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.id} className="bg-card border border-border rounded-xl p-5 flex gap-4">
                <div className="w-24 h-20 rounded-lg overflow-hidden bg-muted flex-none">
                  {item.product?.images?.[0] ? (
                    <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-medium text-foreground line-clamp-1">{item.product?.name}</h3>
                      {item.product?.categoryName && (
                        <Badge variant="secondary" className="mt-1 text-xs">{item.product.categoryName}</Badge>
                      )}
                    </div>
                    <button
                      onClick={() => handleRemove(item.productId ?? "", item.product?.name || "")}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-2 border border-border rounded-lg overflow-hidden">
                      <button onClick={() => handleQty(item.productId ?? "", item.quantity - 1)} className="w-8 h-8 flex items-center justify-center hover:bg-muted transition-colors">
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                      <button onClick={() => handleQty(item.productId ?? "", item.quantity + 1)} className="w-8 h-8 flex items-center justify-center hover:bg-muted transition-colors">
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="font-bold text-primary">
                      ₹{((item.product?.discountedPrice ?? item.product?.price ?? 0) * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div>
            <div className="bg-card border border-border rounded-xl p-6 sticky top-24">
              <h2 className="font-serif text-xl font-bold mb-6">Order Summary</h2>
              <div className="mb-6">
                <label className="text-sm font-medium mb-2 block">Have a coupon?</label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    className="font-mono"
                  />
                  <Button variant="outline" onClick={handleApplyCoupon} disabled={validateCoupon.isPending}>
                    <Tag className="w-4 h-4" />
                  </Button>
                </div>
                {couponMsg && (
                  <p className={`text-xs mt-2 ${couponDiscount > 0 ? 'text-green-600' : 'text-destructive'}`}>
                    {couponMsg}
                  </p>
                )}
              </div>
              <Separator className="mb-4" />
              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>₹{subtotal.toLocaleString()}</span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Coupon discount</span>
                    <span>- ₹{couponDiscount.toLocaleString()}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-primary">₹{finalTotal.toLocaleString()}</span>
                </div>
              </div>
              <Button className="w-full" size="lg" onClick={() => setLocation("/checkout")}>
                Proceed to Checkout
              </Button>
              <p className="text-xs text-center text-muted-foreground mt-3">Secure checkout • Free cancellation</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
