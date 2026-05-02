import { useState } from "react";
import {
  useAdminListProducts, useAdminDeleteProduct, useAdminCreateProduct,
  useAdminListCategories, getAdminListProductsQueryKey,
  getAdminListCategoriesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/stores/auth";
import { Plus, Trash2, X } from "lucide-react";

const EMPTY_FORM = { categoryId: "", name: "", shortDescription: "", price: "", discountedPrice: "", durationHours: "4" };

export default function AdminProducts() {
  const { user } = useAuthStore();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data: products, isLoading } = useAdminListProducts({
    query: { enabled: user?.role === "admin", queryKey: getAdminListProductsQueryKey() },
  });
  const { data: categories } = useAdminListCategories({
    query: { enabled: user?.role === "admin", queryKey: getAdminListCategoriesQueryKey() },
  });
  const deleteProduct = useAdminDeleteProduct();
  const createProduct = useAdminCreateProduct();

  const invalidate = () => qc.invalidateQueries({ queryKey: getAdminListProductsQueryKey() });

  const handleCreate = () => {
    if (!form.name || !form.categoryId || !form.price) {
      toast({ title: "Please fill required fields", variant: "destructive" });
      return;
    }
    createProduct.mutate({
      data: {
        categoryId: form.categoryId,
        name: form.name,
        shortDescription: form.shortDescription,
        price: parseFloat(form.price),
        discountedPrice: form.discountedPrice ? parseFloat(form.discountedPrice) : undefined,
        durationHours: parseInt(form.durationHours) || 4,
      } as Parameters<typeof createProduct.mutate>[0]["data"],
    }, {
      onSuccess: () => { invalidate(); setAdding(false); setForm(EMPTY_FORM); toast({ title: "Product created" }); },
      onError: () => toast({ title: "Failed to create product", variant: "destructive" }),
    });
  };

  const handleDelete = (id: string, name: string) => {
    if (!confirm(`Deactivate "${name}"?`)) return;
    deleteProduct.mutate({ id }, {
      onSuccess: () => { invalidate(); toast({ title: "Product deactivated" }); },
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-serif text-3xl font-bold">Products</h1>
        <Button onClick={() => setAdding(!adding)} size="sm" className="gap-2">
          {adding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {adding ? "Cancel" : "Add Product"}
        </Button>
      </div>

      {adding && (
        <div className="bg-card border border-border rounded-xl p-6 mb-8 space-y-4">
          <h2 className="font-medium">New Product</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label className="mb-2 block">Category *</Label>
              <Select value={form.categoryId} onValueChange={(v) => setForm({ ...form, categoryId: v })}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  {(categories || []).map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-2 block">Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <Label className="mb-2 block">Price (₹) *</Label>
              <Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </div>
            <div>
              <Label className="mb-2 block">Discounted Price (₹)</Label>
              <Input type="number" value={form.discountedPrice} onChange={(e) => setForm({ ...form, discountedPrice: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Label className="mb-2 block">Short Description</Label>
              <Input value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} />
            </div>
          </div>
          <Button onClick={handleCreate} disabled={createProduct.isPending}>
            {createProduct.isPending ? "Saving..." : "Create Product"}
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />)}</div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full">
            <thead className="border-b border-border">
              <tr>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Product</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Category</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Price</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th>
                <th className="p-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(products || []).length === 0 ? (
                <tr><td colSpan={5} className="text-center p-12 text-muted-foreground">No products</td></tr>
              ) : (products || []).map((p) => (
                <tr key={p.id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-4">
                    <p className="font-medium text-sm">{p.name}</p>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{p.shortDescription}</p>
                  </td>
                  <td className="p-4 text-sm text-muted-foreground">{p.categoryName}</td>
                  <td className="p-4">
                    <span className="font-bold text-sm">₹{p.price.toLocaleString()}</span>
                    {p.discountedPrice && (
                      <span className="text-xs text-muted-foreground ml-2 line-through">
                        ₹{p.discountedPrice.toLocaleString()}
                      </span>
                    )}
                  </td>
                  <td className="p-4">
                    <Badge variant={p.isAvailable ? "default" : "secondary"} className="text-xs">
                      {p.isAvailable ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() => handleDelete(p.id, p.name)}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
