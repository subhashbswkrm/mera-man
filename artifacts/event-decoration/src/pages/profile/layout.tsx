import { Link, useLocation } from "wouter";
import { useGetUnreadNotificationCount } from "@workspace/api-client-react";
import { useAuthStore } from "@/stores/auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { User, Package, Heart, MapPin, Bell, Shield } from "lucide-react";

const NAV = [
  { href: "/profile", label: "Profile", icon: User },
  { href: "/profile/orders", label: "Orders", icon: Package },
  { href: "/profile/wishlist", label: "Wishlist", icon: Heart },
  { href: "/profile/addresses", label: "Addresses", icon: MapPin },
  { href: "/profile/notifications", label: "Notifications", icon: Bell, badge: true },
];

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user } = useAuthStore();
  const { data: unreadData } = useGetUnreadNotificationCount();
  const unreadCount = unreadData?.count || 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-[260px_1fr] gap-8">
          {/* Sidebar */}
          <aside>
            <div className="bg-card border border-border rounded-2xl p-6 mb-4 sticky top-24">
              <div className="flex flex-col items-center text-center mb-6 pb-6 border-b border-border">
                <Avatar className="w-16 h-16 mb-3">
                  <AvatarImage src={user?.avatarUrl || ""} />
                  <AvatarFallback className="text-xl font-bold bg-primary/10 text-primary">
                    {(user?.fullName || user?.email || "U").charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <p className="font-medium">{user?.fullName || "User"}</p>
                <p className="text-xs text-muted-foreground mt-1">{user?.email}</p>
              </div>
              <nav className="space-y-1">
                {NAV.map(({ href, label, icon: Icon, badge }) => {
                  const active = location === href || (href !== "/profile" && location.startsWith(href));
                  return (
                    <Link key={href} href={href}>
                      <div className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`} data-testid={`nav-${label.toLowerCase()}`}>
                        <Icon className="w-4 h-4" />
                        {label}
                        {badge && unreadCount > 0 && (
                          <Badge className="ml-auto text-xs bg-primary text-primary-foreground">{unreadCount}</Badge>
                        )}
                      </div>
                    </Link>
                  );
                })}
                {user?.role === "admin" && (
                  <Link href="/admin">
                    <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer" data-testid="nav-admin">
                      <Shield className="w-4 h-4" />
                      Admin Panel
                    </div>
                  </Link>
                )}
              </nav>
            </div>
          </aside>

          {/* Content */}
          <main>{children}</main>
        </div>
      </div>
    </div>
  );
}
