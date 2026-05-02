import { useState } from "react";
import {
  useAdminListCoupons, useAdminCreateCoupon,
  getAdminListCouponsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/stores/auth";
import { Plus, Tag } from "lucide-react";

type DiscountType = "percentage" | "fixed";
interface CouponForm { code: string; discountType: DiscountType; discountValue: string; minOrderAmount: string; maxUses: string; }
const EMPTY: CouponForm = { code: "", discountType: "percentage", discountValue: "", minOrderAmount: "", maxUses: "" };

export default function AdminCoupons() {
  const { user } = useAuthStore();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState<CouponForm>(EMPTY);

  const { data: coupons, isLoading } = useAdminListCoupons({
    query: { enabled: user?.role === "admin", queryKey: getAdminListCouponsQueryKey() },
  });
  const create = useAdminCreateCoupon();

  const handleCreate = () => {
    if (!form.code || !form.discountValue) {
      toast({ title: "Code and discount required", variant: "destructive" });
      return;
    }
    create.mutate({
      data: {
        code: form.code.toUpperCase(),
        discountType: form.discountType,
        discountValue: parseFloat(form.discountValue),
        minOrderAmount: form.minOrderAmount ? parseFloat(form.minOrderAmount) : undefined,
        maxUses: form.maxUses ? parseInt(form.maxUses) : undefined,
      } as Parameters<typeof create.mutate>[0]["data"],
    }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getAdminListCouponsQueryKey() });
        setAdding(false);
        setForm(EMPTY);
        toast({ title: "Coupon created" });
      },
      onError: () => toast({ title: "Failed to create coupon", variant: "destructive" }),
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-serif text-3xl font-bold">Coupons</h1>
        <Button onClick={() => setAdding(!adding)} size="sm" className="gap-2">
          <Plus className="w-4 h-4" /> Add Coupon
        </Button>
      </div>

      {adding && (
        <div className="bg-card border border-border rounded-xl p-6 mb-8 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label className="mb-2 block">Code *</Label>
              <Input
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="CELEBRATE10"
                className="font-mono"
              />
            </div>
            <div>
              <Label className="mb-2 block">Discount Type *</Label>
              <Select
                value={form.discountType}
                onValueChange={(v) => setForm({ ...form, discountType: v as DiscountType })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage (%)</SelectItem>
                  <SelectItem value="fixed">Fixed Amount (₹)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-2 block">Discount Value *</Label>
              <Input
                type="number"
                value={form.discountValue}
                onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                placeholder={form.discountType === "percentage" ? "e.g. 10" : "e.g. 500"}
              />
            </div>
            <div>
              <Label className="mb-2 block">Min Order Amount (₹)</Label>
              <Input
                type="number"
                value={form.minOrderAmount}
                onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
              />
            </div>
            <div>
              <Label className="mb-2 block">Max Uses</Label>
              <Input
                type="number"
                value={form.maxUses}
                onChange={(e) => setForm({ ...form, maxUses: e.target.value })}
              />
            </div>
          </div>
          <div className="flex gap-3">
            <Button onClick={handleCreate} disabled={create.isPending}>Create Coupon</Button>
            <Button variant="outline" onClick={() => { setAdding(false); setForm(EMPTY); }}>Cancel</Button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />)}</div>
      ) : (
        <div className="space-y-3">
          {(coupons || []).length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Tag className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p>No coupons yet. Create one above!</p>
            </div>
          ) : (coupons || []).map((coupon) => (
            <div key={coupon.id} className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-mono font-bold text-primary">{coupon.code}</span>
                  <Badge variant={coupon.isActive ? "default" : "secondary"} className="text-xs">
                    {coupon.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {coupon.discountType === "percentage"
                    ? `${coupon.discountValue}% off`
                    : `₹${coupon.discountValue} off`}
                  {Number(coupon.minOrderAmount) > 0 && ` · Min order: ₹${Number(coupon.minOrderAmount).toLocaleString()}`}
                  {coupon.maxUses && ` · Max ${coupon.maxUses} uses`}
                </p>
              </div>
              <div className="text-sm text-muted-foreground">
                Used: {coupon.usedCount || 0}{coupon.maxUses ? `/${coupon.maxUses}` : ""}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
