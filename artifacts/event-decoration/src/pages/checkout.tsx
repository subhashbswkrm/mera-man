import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  useGetCart, useListAddresses, useCreateOrder, useVerifyPayment,
  getGetCartQueryKey, getListAddressesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuthStore } from "@/stores/auth";
import { Check, MapPin, CreditCard, Package, PartyPopper, ChevronRight } from "lucide-react";

const STEPS = ["Delivery", "Review", "Payment", "Confirmation"];

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const qc = useQueryClient();
  const { isAuthenticated } = useAuthStore();

  const [step, setStep] = useState(0);
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
  const [eventDate, setEventDate] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [orderId, setOrderId] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  const { data: cart } = useGetCart({
    query: { enabled: isAuthenticated, queryKey: getGetCartQueryKey() },
  });
  const { data: addresses } = useListAddresses({
    query: { enabled: isAuthenticated, queryKey: getListAddressesQueryKey() },
  });
  const createOrder = useCreateOrder();
  const verifyPayment = useVerifyPayment();

  if (!isAuthenticated) {
    setLocation("/auth/login");
    return null;
  }

  const items = cart?.items || [];

  const handleCreateOrder = () => {
    const orderData = {
      addressId: selectedAddress ?? undefined,
      specialInstructions: specialInstructions || undefined,
      ...(eventDate ? { eventDate } : {}),
    };
    createOrder.mutate({
      data: orderData as Parameters<typeof createOrder.mutate>[0]["data"],
    }, {
      onSuccess: (data) => {
        setOrderId(data.orderId);
        setOrderNumber(data.orderNumber ?? null);
        setStep(2);
      },
      onError: () => toast({ title: "Error creating order", variant: "destructive" }),
    });
  };

  const handlePayment = () => {
    if (!orderId) return;
    verifyPayment.mutate({
      data: { orderId, razorpayOrderId: "", razorpayPaymentId: "", razorpaySignature: "" },
    }, {
      onSuccess: (data) => {
        qc.invalidateQueries({ queryKey: getGetCartQueryKey() });
        setOrderNumber(data.orderNumber ?? orderNumber);
        setStep(3);
      },
      onError: () => toast({ title: "Payment failed", variant: "destructive" }),
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Progress */}
        <div className="flex items-center justify-between mb-12">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-colors ${i < step ? 'bg-green-500 text-white' : i === step ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                  {i < step ? <Check className="w-5 h-5" /> : i + 1}
                </div>
                <span className={`text-xs mt-2 font-medium ${i === step ? 'text-primary' : 'text-muted-foreground'}`}>{s}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-4 mb-5 transition-colors ${i < step ? 'bg-green-500' : 'bg-muted'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Step 0: Delivery */}
        {step === 0 && (
          <div className="space-y-8">
            <div>
              <h2 className="font-serif text-2xl font-bold mb-2 flex items-center gap-2"><MapPin className="w-5 h-5 text-primary" /> Delivery Details</h2>
              <p className="text-muted-foreground">Tell us where and when your event is happening.</p>
            </div>

            {addresses && addresses.length > 0 && (
              <div>
                <h3 className="font-medium mb-3">Saved Addresses</h3>
                <div className="grid gap-3">
                  {addresses.map((addr) => (
                    <button
                      key={addr.id}
                      onClick={() => setSelectedAddress(addr.id)}
                      className={`text-left p-4 border rounded-xl transition-colors ${selectedAddress === addr.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'}`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{addr.label || "Home"}</p>
                          <p className="text-sm text-muted-foreground mt-1">{addr.fullAddress}, {addr.city}, {addr.state} - {addr.pincode}</p>
                        </div>
                        {addr.isDefault && <Badge variant="secondary" className="text-xs">Default</Badge>}
                        {selectedAddress === addr.id && <Check className="w-5 h-5 text-primary" />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <Label className="text-sm font-medium mb-2 block">Event Date *</Label>
              <Input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                min={new Date(Date.now() + 86400000).toISOString().split("T")[0]}
              />
            </div>

            <div>
              <Label className="text-sm font-medium mb-2 block">Special Instructions</Label>
              <Textarea
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="Any special requirements, color preferences, or notes for our decorator..."
                rows={4}
              />
            </div>

            <Button size="lg" onClick={() => setStep(1)} disabled={!eventDate} className="w-full">
              Continue to Review <ChevronRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        )}

        {/* Step 1: Review */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-2xl font-bold mb-2 flex items-center gap-2"><Package className="w-5 h-5 text-primary" /> Order Review</h2>
              <p className="text-muted-foreground">Please review your order before proceeding to payment.</p>
            </div>

            <div className="bg-card border border-border rounded-xl divide-y divide-border">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-4 p-4">
                  <div className="w-16 h-12 rounded-lg overflow-hidden bg-muted flex-none">
                    {item.product?.images?.[0] ? (
                      <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                    ) : <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{item.product?.name}</p>
                    <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-bold text-primary text-sm">
                    ₹{((item.product?.discountedPrice ?? item.product?.price ?? 0) * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            <div className="bg-card border border-border rounded-xl p-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Event Date</span>
                <span className="font-medium">{eventDate}</span>
              </div>
              {selectedAddress && addresses && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Address</span>
                  <span className="font-medium text-right max-w-xs">{addresses.find(a => a.id === selectedAddress)?.fullAddress}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-primary">₹{(cart?.total || 0).toLocaleString()}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" size="lg" onClick={() => setStep(0)} className="flex-1">Back</Button>
              <Button size="lg" onClick={handleCreateOrder} disabled={createOrder.isPending} className="flex-1">
                {createOrder.isPending ? "Processing..." : "Proceed to Payment"}
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Payment */}
        {step === 2 && (
          <div className="space-y-8">
            <div>
              <h2 className="font-serif text-2xl font-bold mb-2 flex items-center gap-2"><CreditCard className="w-5 h-5 text-primary" /> Payment</h2>
              <p className="text-muted-foreground">Complete your payment securely through Razorpay.</p>
            </div>

            <div className="bg-card border border-border rounded-xl p-8 text-center">
              <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <CreditCard className="w-8 h-8 text-blue-500" />
              </div>
              <h3 className="font-serif text-xl font-bold mb-2">Razorpay Checkout</h3>
              <p className="text-muted-foreground mb-2">Order #{orderNumber}</p>
              <p className="text-3xl font-bold text-primary mb-6">₹{(cart?.total || 0).toLocaleString()}</p>
              <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto mb-6">
                {["VISA", "Mastercard", "UPI", "NetBanking"].map((method) => (
                  <div key={method} className="border border-border rounded-lg px-3 py-2 text-xs text-muted-foreground text-center">{method}</div>
                ))}
              </div>
              <Button size="lg" onClick={handlePayment} disabled={verifyPayment.isPending} className="w-full max-w-xs">
                {verifyPayment.isPending ? "Processing Payment..." : "Pay Now — Simulated"}
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Confirmation */}
        {step === 3 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
              <PartyPopper className="w-12 h-12 text-green-500" />
            </div>
            <h2 className="font-serif text-4xl font-bold text-green-600 mb-3">Booking Confirmed!</h2>
            <p className="text-muted-foreground text-lg mb-2">Your order has been placed successfully.</p>
            {orderNumber && (
              <p className="text-foreground font-medium mb-8">Order Number: <span className="text-primary font-bold">{orderNumber}</span></p>
            )}
            <div className="bg-muted/50 rounded-xl p-6 max-w-md mx-auto mb-8 text-left">
              <h3 className="font-medium mb-3">What happens next?</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {[
                  "Our team will contact you within 2 hours",
                  "A dedicated coordinator will be assigned to your event",
                  "We'll confirm all details 48 hours before the event",
                  "Our team arrives on time and sets everything up",
                ].map((s, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-green-500 flex-none mt-0.5" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex gap-3 justify-center">
              <Button asChild><Link href="/profile/orders">View Orders</Link></Button>
              <Button variant="outline" asChild><Link href="/events">Continue Browsing</Link></Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Link({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href}>{children}</a>;
}
