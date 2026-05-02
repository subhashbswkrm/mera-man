import { Link } from "wouter";
import { Heart, Star, Check } from "lucide-react";
import { ProductWithCategory } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useWishlistStore } from "@/stores/wishlist";
import { useCartStore } from "@/stores/cart";
import { useToast } from "@/hooks/use-toast";

interface ProductCardProps {
  product: ProductWithCategory;
}

export function ProductCard({ product }: ProductCardProps) {
  const { isInWishlist, setItems, items } = useWishlistStore();
  const { setCart } = useCartStore();
  const { toast } = useToast();
  
  const inWishlist = isInWishlist(product.id);
  const discountPercent = product.discountedPrice 
    ? Math.round(((product.price - product.discountedPrice) / product.price) * 100) 
    : 0;

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (inWishlist) {
      setItems(items.filter(i => i.productId !== product.id));
      toast({ title: "Removed from wishlist" });
    } else {
      setItems([...items, { id: Date.now().toString(), productId: product.id, product }]);
      toast({ title: "Added to wishlist" });
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    // Simulate adding to cart
    toast({ title: "Added to cart" });
  };

  return (
    <Link href={`/products/${product.id}`}>
      <Card className="group overflow-hidden hover:shadow-lg transition-all duration-300 h-full flex flex-col cursor-pointer border-card-border bg-card">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {product.images?.[0] ? (
            <img 
              src={product.images[0]} 
              alt={product.name}
              className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20" />
          )}
          
          <button 
            onClick={handleWishlist}
            className="absolute top-3 right-3 p-2 rounded-full bg-background/80 backdrop-blur hover:bg-background transition-colors"
          >
            <Heart className={`w-5 h-5 ${inWishlist ? 'fill-primary text-primary' : 'text-foreground'}`} />
          </button>

          {discountPercent > 0 && (
            <Badge className="absolute top-3 left-3 bg-destructive text-destructive-foreground">
              {discountPercent}% OFF
            </Badge>
          )}

          {product.categoryName && (
            <Badge variant="secondary" className="absolute bottom-3 left-3 backdrop-blur bg-background/80">
              {product.categoryName}
            </Badge>
          )}
        </div>

        <CardContent className="p-4 flex-1 flex flex-col">
          <h3 className="font-serif font-bold text-lg line-clamp-2 mb-2 text-card-foreground group-hover:text-primary transition-colors">
            {product.name}
          </h3>

          {product.avgRating && product.reviewCount && product.reviewCount > 0 ? (
            <div className="flex items-center gap-1 mb-3">
              <Star className="w-4 h-4 fill-secondary text-secondary" />
              <span className="text-sm font-medium">{product.avgRating.toFixed(1)}</span>
              <span className="text-sm text-muted-foreground">({product.reviewCount})</span>
            </div>
          ) : null}

          {product.includes && product.includes.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4 mt-auto">
              {product.includes.slice(0, 3).map((item, i) => (
                <div key={i} className="flex items-center text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                  <Check className="w-3 h-3 mr-1 text-primary" />
                  {item}
                </div>
              ))}
            </div>
          )}

          <div className="flex items-end gap-2 mt-auto pt-4">
            <span className="text-xl font-bold text-primary">
              ₹{product.discountedPrice || product.price}
            </span>
            {product.discountedPrice && (
              <span className="text-sm text-muted-foreground line-through mb-1">
                ₹{product.price}
              </span>
            )}
          </div>
        </CardContent>

        <CardFooter className="p-4 pt-0 gap-2">
          <Button variant="outline" className="w-full" onClick={handleAddToCart}>
            Add to Cart
          </Button>
          <Button className="w-full">
            Book Now
          </Button>
        </CardFooter>
      </Card>
    </Link>
  );
}
