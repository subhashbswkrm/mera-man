import { Link, useLocation } from "wouter";
import { useAuthStore } from "@/stores/auth";
import { LayoutDashboard, Package, FolderOpen, Tag, Star } from "lucide-react";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: Package },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderOpen },
  { href: "/admin/coupons", label: "Coupons", icon: Tag },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user } = useAuthStore();

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="font-serif text-2xl font-bold mb-3">Access Denied</p>
          <p className="text-muted-foreground mb-6">You don't have permission to access the admin panel.</p>
          <Link href="/"><span className="text-primary hover:underline">Go to Home</span></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-60 bg-sidebar text-sidebar-foreground flex-none flex flex-col sticky top-0 h-screen">
        <div className="p-6 border-b border-sidebar-border">
          <p className="font-serif text-lg font-bold text-sidebar-primary">CelebrationCraft</p>
          <p className="text-xs text-sidebar-foreground/60 mt-1">Admin Panel</p>
        </div>
        <nav className="p-4 flex-1 space-y-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = location === href || (href !== "/admin" && location.startsWith(href));
            return (
              <Link key={href} href={href}>
                <div className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${active ? 'bg-sidebar-primary/20 text-sidebar-primary' : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'}`} data-testid={`admin-nav-${label.toLowerCase()}`}>
                  <Icon className="w-4 h-4" />
                  {label}
                </div>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-sidebar-border">
          <p className="text-xs text-sidebar-foreground/40">{user.email}</p>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
