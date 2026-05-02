import { useState } from "react";
import { useListGallery, useListCategories, getListGalleryQueryKey } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

export default function Gallery() {
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);
  const [lightbox, setLightbox] = useState<string | null>(null);

  const { data: gallery, isLoading } = useListGallery(
    { categoryId: selectedCategory },
    { query: { queryKey: getListGalleryQueryKey({ categoryId: selectedCategory }) } }
  );
  const { data: categories } = useListCategories();

  const items = gallery || [];

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-br from-primary/5 to-secondary/5 border-b border-border py-16">
        <div className="container mx-auto px-4 text-center">
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">Our Portfolio</Badge>
          <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">Gallery</h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">A glimpse into the magical celebrations we've created for families across India.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        {/* Category filters */}
        <div className="flex flex-wrap gap-2 mb-8 items-center">
          <Button
            variant={!selectedCategory ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(undefined)}
            data-testid="button-filter-all"
          >
            All
          </Button>
          {(categories || []).map((cat) => (
            <Button
              key={cat.id}
              variant={selectedCategory === cat.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(cat.id)}
              data-testid={`button-filter-${cat.slug}`}
            >
              {cat.name}
            </Button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[...Array(9)].map((_, i) => <div key={i} className="aspect-square bg-muted rounded-xl animate-pulse" />)}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-24">
            <p className="font-serif text-2xl text-muted-foreground mb-3">No gallery items found</p>
            <Button variant="outline" onClick={() => setSelectedCategory(undefined)}>Show All</Button>
          </div>
        ) : (
          <div className="columns-2 md:columns-3 gap-4 space-y-4">
            {items.map((item) => (
              <div key={item.id} className="break-inside-avoid mb-4" data-testid={`img-gallery-${item.id}`}>
                <button onClick={() => setLightbox(item.imageUrl)} className="w-full group overflow-hidden rounded-xl block">
                  <img
                    src={item.imageUrl}
                    alt={item.caption || "Gallery"}
                    className="w-full object-cover group-hover:scale-105 transition-transform duration-500 rounded-xl"
                  />
                  {item.caption && (
                    <div className="mt-2 px-1">
                      <p className="text-sm text-muted-foreground">{item.caption}</p>
                    </div>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4" onClick={() => setLightbox(null)} data-testid="lightbox">
          <button className="absolute top-4 right-4 text-white/80 hover:text-white" onClick={() => setLightbox(null)} data-testid="button-close-lightbox">
            <X className="w-8 h-8" />
          </button>
          <img src={lightbox} alt="Gallery" className="max-w-full max-h-[90vh] object-contain rounded-lg" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}
