import { useState } from "react";
import { useGetProfile, useUpdateProfile, getGetProfileQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/stores/auth";
import { User, Mail, Phone, Calendar, Shield } from "lucide-react";

export default function Profile() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const { isAuthenticated } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ fullName: "", phone: "" });

  const { data: profile, isLoading } = useGetProfile({
    query: { enabled: isAuthenticated, queryKey: getGetProfileQueryKey() },
  });

  const update = useUpdateProfile();

  const handleEdit = () => {
    setForm({ fullName: profile?.fullName || "", phone: profile?.phone || "" });
    setEditing(true);
  };

  const handleSave = () => {
    update.mutate({ data: { fullName: form.fullName, phone: form.phone } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetProfileQueryKey() });
        setEditing(false);
        toast({ title: "Profile updated!" });
      },
      onError: () => toast({ title: "Failed to update", variant: "destructive" }),
    });
  };

  if (!isAuthenticated) return (
    <div className="text-center py-24">
      <p className="text-muted-foreground mb-4">Please sign in to view your profile.</p>
      <Button asChild><a href="/auth/login">Sign In</a></Button>
    </div>
  );

  if (isLoading) return (
    <div className="py-16 text-center">
      <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto" />
    </div>
  );

  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "long" })
    : "—";

  return (
    <div className="space-y-8">
      <div className="bg-card border border-border rounded-2xl p-8">
        <div className="flex items-start justify-between mb-8">
          <h2 className="font-serif text-2xl font-bold">Personal Information</h2>
          {!editing && (
            <Button variant="outline" onClick={handleEdit}>Edit Profile</Button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-start gap-8">
          <div className="flex flex-col items-center gap-3">
            <Avatar className="w-24 h-24">
              <AvatarImage src={profile?.avatarUrl || ""} />
              <AvatarFallback className="text-2xl font-bold bg-primary/10 text-primary">
                {(profile?.fullName || profile?.email || "U").charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            {profile?.role === "admin" && (
              <Badge className="bg-primary/10 text-primary border-primary/20 gap-1">
                <Shield className="w-3 h-3" /> Admin
              </Badge>
            )}
          </div>

          <div className="flex-1 grid sm:grid-cols-2 gap-6">
            {editing ? (
              <>
                <div>
                  <Label className="mb-2 block">Full Name</Label>
                  <Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
                </div>
                <div>
                  <Label className="mb-2 block">Phone</Label>
                  <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 XXXXX XXXXX" />
                </div>
                <div className="sm:col-span-2 flex gap-3 mt-2">
                  <Button onClick={handleSave} disabled={update.isPending}>
                    {update.isPending ? "Saving..." : "Save Changes"}
                  </Button>
                  <Button variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
                </div>
              </>
            ) : (
              <>
                {[
                  { icon: User, label: "Full Name", value: profile?.fullName || "—" },
                  { icon: Mail, label: "Email", value: profile?.email || "—" },
                  { icon: Phone, label: "Phone", value: profile?.phone || "—" },
                  { icon: Calendar, label: "Member Since", value: memberSince },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label}>
                    <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                      <Icon className="w-3 h-3" />{label}
                    </p>
                    <p className="font-medium">{value}</p>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
