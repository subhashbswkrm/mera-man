import {
  useListNotifications, useMarkAllNotificationsRead,
  getListNotificationsQueryKey, getGetUnreadNotificationCountQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/stores/auth";
import { Bell, Package, Tag, Settings, Star } from "lucide-react";

const TYPE_ICONS: Record<string, React.ReactNode> = {
  order: <Package className="w-5 h-5 text-blue-500" />,
  promo: <Tag className="w-5 h-5 text-green-500" />,
  system: <Settings className="w-5 h-5 text-gray-500" />,
  review: <Star className="w-5 h-5 text-yellow-500" />,
};

export default function Notifications() {
  const { isAuthenticated } = useAuthStore();
  const qc = useQueryClient();

  const { data: notifications, isLoading } = useListNotifications({
    query: { enabled: isAuthenticated, queryKey: getListNotificationsQueryKey() },
  });
  const markAll = useMarkAllNotificationsRead();

  const handleMarkAll = () => {
    markAll.mutate(undefined, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListNotificationsQueryKey() });
        qc.invalidateQueries({ queryKey: getGetUnreadNotificationCountQueryKey() });
      },
    });
  };

  const unreadCount = (notifications || []).filter((n) => !n.isRead).length;

  if (!isAuthenticated) return (
    <div className="text-center py-16">
      <p className="text-muted-foreground">Please sign in to view notifications.</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="font-serif text-2xl font-bold">Notifications</h2>
          {unreadCount > 0 && <Badge className="bg-primary text-primary-foreground">{unreadCount} new</Badge>}
        </div>
        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" onClick={handleMarkAll}>Mark all read</Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />)}</div>
      ) : (notifications || []).length === 0 ? (
        <div className="text-center py-16">
          <Bell className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-40" />
          <h3 className="font-serif text-xl font-bold mb-2">No notifications</h3>
          <p className="text-muted-foreground">You're all caught up!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {(notifications || []).map((n) => (
            <div
              key={n.id}
              className={`flex items-start gap-4 p-4 rounded-xl border transition-colors ${!n.isRead ? 'bg-primary/5 border-primary/20' : 'bg-card border-border'}`}
            >
              <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center flex-none">
                {TYPE_ICONS[n.type] || <Bell className="w-5 h-5 text-muted-foreground" />}
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className={`text-sm font-medium ${!n.isRead ? 'text-foreground' : 'text-muted-foreground'}`}>{n.title}</p>
                  {!n.isRead && <div className="w-2 h-2 bg-primary rounded-full flex-none mt-1" />}
                </div>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{n.body}</p>
                <p className="text-xs text-muted-foreground mt-2">
                  {new Date(n.createdAt!).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
