import { useParams, Link, useLocation } from "wouter";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product-card";
import {
  useGetProduct, useGetRelatedProducts, useGetWishlist,
  useAddToCart, useAddToWishlist, useRemoveFromWishlist,
  getGetCartQueryKey, getGetWishlistQueryKey,
  getGetProductQueryKey, getGetRelatedProductsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuthStore } from "@/stores/auth";
import { Heart, Check, Clock, Star, ChevronRight, ShieldCheck, RefreshCcw, Phone } from "lucide-react";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const qc = useQueryClient();
  const { isAuthenticated } = useAuthStore();
  const [activeImg, setActiveImg] = useState(0);

  const { data: product, isLoading } = useGetProduct(id, {
    query: { enabled: !!id, queryKey: getGetProductQueryKey(id) },
  });
  const { data: related } = useGetRelatedProducts(id, {
    query: { enabled: !!id, queryKey: getGetRelatedProductsQueryKey(id) },
  });
  const { data: wishlist } = useGetWishlist({
    query: { enabled: isAuthenticated, queryKey: getGetWishlistQueryKey() },
  });

  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();

  const inWishlist = wishlist?.some((w) => w.productId === id);
  const images = product?.images || [];
  const discount = product?.discountedPrice
    ? Math.round(((product.price - product.discountedPrice) / product.price) * 100)
    : 0;

  const handleAddToCart = () => {
    if (!isAuthenticated) { setLocation("/auth/login"); return; }
    addToCart.mutate({ data: { productId: id, quantity: 1 } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({ title: "Added to cart!", description: product?.name });
      },
      onError: () => toast({ title: "Error", description: "Could not add to cart", variant: "destructive" }),
    });
  };

  const handleWishlist = () => {
    if (!isAuthenticated) { setLocation("/auth/login"); return; }
    if (inWishlist) {
      removeFromWishlist.mutate({ productId: id }, {
        onSuccess: () => { qc.invalidateQueries({ queryKey: getGetWishlistQueryKey() }); toast({ title: "Removed from wishlist" }); },
      });
    } else {
      addToWishlist.mutate({ data: { productId: id } }, {
        onSuccess: () => { qc.invalidateQueries({ queryKey: getGetWishlistQueryKey() }); toast({ title: "Saved to wishlist" }); },
      });
    }
  };

  if (isLoading) return (
    <div className="container mx-auto px-4 py-16 grid md:grid-cols-2 gap-12">
      <div className="aspect-[4/3] bg-muted rounded-xl animate-pulse" />
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => <div key={i} className="h-6 bg-muted rounded animate-pulse" style={{ width: `${80 - i * 10}%` }} />)}
      </div>
    </div>
  );

  if (!product) return (
    <div className="container mx-auto px-4 py-24 text-center">
      <p className="font-serif text-2xl text-muted-foreground">Product not found</p>
      <Button asChild className="mt-6"><Link href="/events">Browse Packages</Link></Button>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-muted/30 py-4">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/events" className="hover:text-primary transition-colors">Events</Link>
            {product.categorySlug && (
              <>
                <ChevronRight className="w-3 h-3" />
                <Link href={`/events/${product.categorySlug}`} className="hover:text-primary transition-colors">{product.categoryName}</Link>
              </>
            )}
            <ChevronRight className="w-3 h-3" />
            <span className="text-foreground font-medium line-clamp-1">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-12 mb-16">
          <div>
            <div className="aspect-[4/3] overflow-hidden rounded-2xl mb-4 bg-muted">
              {images[activeImg] ? (
                <img src={images[activeImg]} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                  <span className="text-muted-foreground">No image</span>
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImg(i)} className={`flex-none w-20 h-16 rounded-lg overflow-hidden border-2 transition-colors ${i === activeImg ? 'border-primary' : 'border-transparent'}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            {product.categoryName && (
              <Badge className="mb-3 bg-primary/10 text-primary border-primary/20">{product.categoryName}</Badge>
            )}
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">{product.name}</h1>

            {product.avgRating && (product.reviewCount ?? 0) > 0 ? (
              <div className="flex items-center gap-2 mb-4">
                <div className="flex">
                  {[1,2,3,4,5].map((s) => (
                    <Star key={s} className={`w-4 h-4 ${s <= Math.round(product.avgRating!) ? 'fill-secondary text-secondary' : 'text-muted-foreground'}`} />
                  ))}
                </div>
                <span className="font-medium">{product.avgRating.toFixed(1)}</span>
                <span className="text-muted-foreground text-sm">({product.reviewCount} reviews)</span>
              </div>
            ) : null}

            <div className="flex items-end gap-3 mb-6">
              <span className="font-serif text-4xl font-bold text-primary">
                ₹{(product.discountedPrice ?? product.price).toLocaleString()}
              </span>
              {product.discountedPrice && (
                <>
                  <span className="text-xl text-muted-foreground line-through mb-1">₹{product.price.toLocaleString()}</span>
                  <Badge className="bg-destructive text-destructive-foreground mb-1">{discount}% OFF</Badge>
                </>
              )}
            </div>

            <p className="text-muted-foreground leading-relaxed mb-6">{product.shortDescription}</p>

            {product.durationHours && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
                <Clock className="w-4 h-4 text-primary" />
                Setup duration: {product.durationHours} hours
              </div>
            )}

            <div className="flex gap-3 mb-8">
              <Button size="lg" className="flex-1" onClick={handleAddToCart} disabled={addToCart.isPending}>
                {addToCart.isPending ? "Adding..." : "Add to Cart"}
              </Button>
              <Button size="lg" variant="outline" className="flex-1" asChild>
                <Link href="/checkout">Book Now</Link>
              </Button>
              <Button size="icon" variant="outline" onClick={handleWishlist}>
                <Heart className={`w-5 h-5 ${inWishlist ? 'fill-primary text-primary' : ''}`} />
              </Button>
            </div>

            <div className="border border-border rounded-xl divide-y divide-border">
              {[
                { icon: ShieldCheck, text: "Verified professional decorators" },
                { icon: RefreshCcw, text: "Free rescheduling up to 48 hours before event" },
                { icon: Phone, text: "Dedicated coordinator assigned to your event" },
              ].map(({ icon: Icon, text }, i) => (
                <div key={i} className="flex items-center gap-3 p-4">
                  <Icon className="w-5 h-5 text-primary flex-none" />
                  <span className="text-sm text-muted-foreground">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {product.includes && product.includes.length > 0 && (
          <div className="mb-16">
            <h2 className="font-serif text-2xl font-bold mb-6">What's Included</h2>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
              {product.includes.map((item, i) => (
                <div key={i} className="flex items-start gap-3 p-4 bg-card border border-border rounded-xl">
                  <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-none mt-0.5">
                    <Check className="w-3 h-3 text-primary" />
                  </div>
                  <span className="text-sm text-foreground">{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {product.description && (
          <div className="mb-16">
            <h2 className="font-serif text-2xl font-bold mb-4">About This Package</h2>
            <p className="text-muted-foreground leading-relaxed max-w-3xl">{product.description}</p>
          </div>
        )}

        {related && related.length > 0 && (
          <div>
            <h2 className="font-serif text-2xl font-bold mb-6">Similar Packages</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
