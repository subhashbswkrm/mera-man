import { useParams, Link } from "wouter";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { ProductCard } from "@/components/product-card";
import { useGetCategoryBySlug, useListProducts, getGetCategoryBySlugQueryKey, getListProductsQueryKey, ListProductsSort } from "@workspace/api-client-react";
import { ChevronRight, SlidersHorizontal } from "lucide-react";

export default function EventCategory() {
  const { slug } = useParams<{ slug: string }>();
  const [sort, setSort] = useState<ListProductsSort>("newest");
  const [priceRange, setPriceRange] = useState([0, 200000]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [page] = useState(1);

  const { data: category, isLoading: catLoading } = useGetCategoryBySlug(slug, {
    query: { queryKey: getGetCategoryBySlugQueryKey(slug) },
  });

  const { data: productsPage, isLoading: prodsLoading } = useListProducts(
    {
      categoryId: category?.id,
      sort,
      minPrice: priceRange[0] || undefined,
      maxPrice: priceRange[1] < 200000 ? priceRange[1] : undefined,
      page,
      limit: 12,
    },
    { query: { enabled: !!category?.id, queryKey: getListProductsQueryKey({ categoryId: category?.id, sort, page }) } }
  );

  const products = productsPage?.products || [];
  const total = productsPage?.total || 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-gradient-to-br from-primary/5 to-secondary/5 py-12">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight className="w-4 h-4" />
            <Link href="/events" className="hover:text-primary transition-colors">Events</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-foreground font-medium">{category?.name || slug}</span>
          </nav>
          {catLoading ? (
            <div className="h-12 w-64 bg-muted rounded animate-pulse" />
          ) : (
            <div>
              <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-3">{category?.name}</h1>
              <p className="text-muted-foreground text-lg">{category?.description}</p>
            </div>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={() => setSidebarOpen(!sidebarOpen)} className="gap-2">
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </Button>
            <p className="text-sm text-muted-foreground">
              {prodsLoading ? "Loading..." : `${total} packages found`}
            </p>
          </div>
          <Select value={sort} onValueChange={(v) => setSort(v as ListProductsSort)}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="price_asc">Price: Low to High</SelectItem>
              <SelectItem value="price_desc">Price: High to Low</SelectItem>
              <SelectItem value="top_rated">Top Rated</SelectItem>
              <SelectItem value="popular">Most Popular</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-8">
          {sidebarOpen && (
            <aside className="w-64 flex-none">
              <div className="bg-card border border-border rounded-xl p-6 sticky top-24">
                <h3 className="font-serif font-bold text-lg mb-6">Filters</h3>
                <div>
                  <p className="text-sm font-medium mb-3">Price Range</p>
                  <Slider
                    min={0}
                    max={200000}
                    step={1000}
                    value={priceRange}
                    onValueChange={setPriceRange}
                    className="mb-3"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>₹{priceRange[0].toLocaleString()}</span>
                    <span>{priceRange[1] >= 200000 ? "Any" : `₹${priceRange[1].toLocaleString()}`}</span>
                  </div>
                </div>
                <Button variant="ghost" className="w-full mt-4 text-sm" onClick={() => setPriceRange([0, 200000])}>
                  Reset Filters
                </Button>
              </div>
            </aside>
          )}

          <div className="flex-1">
            {prodsLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="aspect-[4/5] bg-muted rounded-xl animate-pulse" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-24">
                <p className="font-serif text-2xl text-muted-foreground mb-4">No packages found</p>
                <p className="text-muted-foreground mb-6">Try adjusting your filters or check back later.</p>
                <Button variant="outline" onClick={() => { setPriceRange([0, 200000]); setSort("newest"); }}>
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
