import { useState } from "react";
import {
  useListAddresses, useCreateAddress, useUpdateAddress, useDeleteAddress,
  useSetDefaultAddress, getListAddressesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/stores/auth";
import { Plus, Pencil, Trash2, Star, MapPin } from "lucide-react";

interface AddressForm {
  label: string;
  fullAddress: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}
const EMPTY: AddressForm = { label: "Home", fullAddress: "", city: "", state: "", pincode: "", isDefault: false };

export default function Addresses() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const { isAuthenticated } = useAuthStore();
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState<AddressForm>(EMPTY);

  const { data: addresses, isLoading } = useListAddresses({
    query: { enabled: isAuthenticated, queryKey: getListAddressesQueryKey() },
  });
  const create = useCreateAddress();
  const update = useUpdateAddress();
  const remove = useDeleteAddress();
  const setDefault = useSetDefaultAddress();

  const invalidate = () => qc.invalidateQueries({ queryKey: getListAddressesQueryKey() });

  const handleSave = () => {
    if (!form.fullAddress || !form.city || !form.state || !form.pincode) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    if (editing) {
      update.mutate({ id: editing, data: form }, {
        onSuccess: () => { invalidate(); setEditing(null); toast({ title: "Address updated" }); },
      });
    } else {
      create.mutate({ data: form }, {
        onSuccess: () => { invalidate(); setAdding(false); setForm(EMPTY); toast({ title: "Address added" }); },
      });
    }
  };

  const handleEdit = (addr: NonNullable<typeof addresses>[0]) => {
    setForm({
      label: addr.label || "Home",
      fullAddress: addr.fullAddress,
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
      isDefault: addr.isDefault ?? false,
    });
    setEditing(addr.id);
    setAdding(false);
  };

  const AddressFormUI = () => (
    <div className="bg-muted/30 border border-border rounded-xl p-6 space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label className="mb-2 block">Label</Label>
          <Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="Home, Office, etc." />
        </div>
        <div>
          <Label className="mb-2 block">City *</Label>
          <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
        </div>
      </div>
      <div>
        <Label className="mb-2 block">Full Address *</Label>
        <Input value={form.fullAddress} onChange={(e) => setForm({ ...form, fullAddress: e.target.value })} placeholder="House no., Street, Area" required />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label className="mb-2 block">State *</Label>
          <Input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} required />
        </div>
        <div>
          <Label className="mb-2 block">PIN Code *</Label>
          <Input value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} required />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="default-addr"
          checked={form.isDefault}
          onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
        />
        <label htmlFor="default-addr" className="text-sm">Set as default address</label>
      </div>
      <div className="flex gap-3">
        <Button onClick={handleSave} disabled={create.isPending || update.isPending}>Save</Button>
        <Button variant="outline" onClick={() => { setEditing(null); setAdding(false); setForm(EMPTY); }}>Cancel</Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-2xl font-bold">Saved Addresses</h2>
        {!adding && !editing && (
          <Button onClick={() => { setAdding(true); setForm(EMPTY); }} size="sm" className="gap-2">
            <Plus className="w-4 h-4" /> Add Address
          </Button>
        )}
      </div>

      {adding && <AddressFormUI />}

      {isLoading ? (
        <div className="space-y-3">{[...Array(2)].map((_, i) => <div key={i} className="h-24 bg-muted rounded-xl animate-pulse" />)}</div>
      ) : (addresses || []).length === 0 ? (
        <div className="text-center py-16">
          <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-40" />
          <p className="text-muted-foreground">No saved addresses yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {(addresses || []).map((addr) => (
            <div key={addr.id}>
              {editing === addr.id ? <AddressFormUI /> : (
                <div className="bg-card border border-border rounded-xl p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-medium">{addr.label || "Home"}</span>
                        {addr.isDefault && <Badge variant="secondary" className="text-xs">Default</Badge>}
                      </div>
                      <p className="text-sm text-muted-foreground">{addr.fullAddress}</p>
                      <p className="text-sm text-muted-foreground">{addr.city}, {addr.state} — {addr.pincode}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {!addr.isDefault && (
                        <button
                          onClick={() => setDefault.mutate({ id: addr.id }, { onSuccess: invalidate })}
                          className="text-muted-foreground hover:text-secondary transition-colors"
                          title="Set as default"
                        >
                          <Star className="w-4 h-4" />
                        </button>
                      )}
                      <button onClick={() => handleEdit(addr)} className="text-muted-foreground hover:text-primary transition-colors">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => remove.mutate({ id: addr.id }, { onSuccess: () => { invalidate(); toast({ title: "Address removed" }); } })}
                        className="text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
