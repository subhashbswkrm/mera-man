import { useState } from "react";
import {
  useAdminListCategories, useAdminCreateCategory, useAdminUpdateCategory,
  getAdminListCategoriesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/stores/auth";
import { Plus, Pencil } from "lucide-react";

interface CatForm { slug: string; name: string; description: string; coverImageUrl: string; displayOrder: number; }
const EMPTY: CatForm = { slug: "", name: "", description: "", coverImageUrl: "", displayOrder: 1 };

export default function AdminCategories() {
  const { user } = useAuthStore();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<CatForm>(EMPTY);

  const { data: categories, isLoading } = useAdminListCategories({
    query: { enabled: user?.role === "admin", queryKey: getAdminListCategoriesQueryKey() },
  });
  const create = useAdminCreateCategory();
  const update = useAdminUpdateCategory();

  const invalidate = () => qc.invalidateQueries({ queryKey: getAdminListCategoriesQueryKey() });

  const handleSave = () => {
    if (!form.name || !form.slug) { toast({ title: "Name and slug required", variant: "destructive" }); return; }
    if (editing) {
      update.mutate(
        { id: editing, data: form as Parameters<typeof update.mutate>[0]["data"] },
        { onSuccess: () => { invalidate(); setEditing(null); toast({ title: "Category updated" }); } }
      );
    } else {
      create.mutate(
        { data: form as Parameters<typeof create.mutate>[0]["data"] },
        { onSuccess: () => { invalidate(); setAdding(false); setForm(EMPTY); toast({ title: "Category created" }); } }
      );
    }
  };

  const FormUI = () => (
    <div className="bg-muted/30 border border-border rounded-xl p-6 space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label className="mb-2 block">Name *</Label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <Label className="mb-2 block">Slug *</Label>
          <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="e.g. birthdays" />
        </div>
        <div>
          <Label className="mb-2 block">Description</Label>
          <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div>
          <Label className="mb-2 block">Display Order</Label>
          <Input
            type="number"
            value={form.displayOrder}
            onChange={(e) => setForm({ ...form, displayOrder: parseInt(e.target.value) || 1 })}
          />
        </div>
        <div className="sm:col-span-2">
          <Label className="mb-2 block">Cover Image URL</Label>
          <Input value={form.coverImageUrl} onChange={(e) => setForm({ ...form, coverImageUrl: e.target.value })} />
        </div>
      </div>
      <div className="flex gap-3">
        <Button onClick={handleSave} disabled={create.isPending || update.isPending}>Save</Button>
        <Button variant="outline" onClick={() => { setAdding(false); setEditing(null); setForm(EMPTY); }}>Cancel</Button>
      </div>
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-serif text-3xl font-bold">Categories</h1>
        {!adding && !editing && (
          <Button onClick={() => { setAdding(true); setForm(EMPTY); }} size="sm" className="gap-2">
            <Plus className="w-4 h-4" /> Add Category
          </Button>
        )}
      </div>

      {adding && <div className="mb-8"><FormUI /></div>}

      {isLoading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />)}</div>
      ) : (
        <div className="space-y-3">
          {(categories || []).map((cat) => (
            <div key={cat.id}>
              {editing === cat.id ? <FormUI /> : (
                <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
                  {cat.coverImageUrl && (
                    <img src={cat.coverImageUrl} alt={cat.name} className="w-12 h-10 rounded-lg object-cover flex-none" />
                  )}
                  <div className="flex-1">
                    <p className="font-medium">{cat.name}</p>
                    <p className="text-xs text-muted-foreground">/{cat.slug} — Order #{cat.displayOrder}</p>
                  </div>
                  <Badge variant={cat.isActive ? "default" : "secondary"} className="text-xs">
                    {cat.isActive ? "Active" : "Inactive"}
                  </Badge>
                  <button
                    onClick={() => {
                      setEditing(cat.id);
                      setAdding(false);
                      setForm({
                        slug: cat.slug,
                        name: cat.name,
                        description: cat.description || "",
                        coverImageUrl: cat.coverImageUrl || "",
                        displayOrder: cat.displayOrder ?? 1,
                      });
                    }}
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
