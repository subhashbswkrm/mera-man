import { Link } from "wouter";
import { useGetWishlist, getGetWishlistQueryKey } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth";
import { Heart } from "lucide-react";

export default function Wishlist() {
  const { isAuthenticated } = useAuthStore();
  const { data: wishlist, isLoading } = useGetWishlist({
    query: { enabled: isAuthenticated, queryKey: getGetWishlistQueryKey() },
  });

  if (!isAuthenticated) return (
    <div className="text-center py-16">
      <p className="text-muted-foreground mb-4">Please sign in to view your wishlist.</p>
      <Button asChild><Link href="/auth/login">Sign In</Link></Button>
    </div>
  );

  if (isLoading) return (
    <div className="py-16 text-center">
      <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto" />
    </div>
  );

  const items = wishlist || [];

  if (items.length === 0) return (
    <div className="text-center py-16">
      <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-40" />
      <h2 className="font-serif text-2xl font-bold mb-3">Your wishlist is empty</h2>
      <p className="text-muted-foreground mb-6">Save packages you love and come back to them anytime.</p>
      <Button asChild><Link href="/events">Explore Packages</Link></Button>
    </div>
  );

  return (
    <div className="space-y-6">
      <h2 className="font-serif text-2xl font-bold">My Wishlist ({items.length})</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => item.product && (
          <ProductCard key={item.id} product={item.product} />
        ))}
      </div>
    </div>
  );
}
