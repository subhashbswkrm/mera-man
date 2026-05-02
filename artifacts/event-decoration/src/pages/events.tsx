import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { useListCategories } from "@workspace/api-client-react";
import { Sparkles } from "lucide-react";

export default function Events() {
  const { data: categories, isLoading } = useListCategories();

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-br from-primary/5 to-secondary/5 border-b border-border py-16">
        <div className="container mx-auto px-4 text-center">
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">All Occasions</Badge>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">Browse All Events</h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Choose your occasion and explore our curated decoration packages designed for every Indian celebration.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {[...Array(15)].map((_, i) => (
              <div key={i} className="aspect-square rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {(categories || []).map((cat) => (
              <Link key={cat.id} href={`/events/${cat.slug}`}>
                <div className="group relative overflow-hidden rounded-xl aspect-square cursor-pointer">
                  {cat.coverImageUrl ? (
                    <img src={cat.coverImageUrl} alt={cat.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-secondary/30" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent group-hover:from-black/80 transition-colors" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="font-serif text-white text-sm md:text-base font-bold leading-tight">{cat.name}</h3>
                    {(cat.productCount ?? 0) > 0 ? (
                      <p className="text-white/70 text-xs mt-1">{cat.productCount} packages</p>
                    ) : (
                      <p className="text-white/50 text-xs mt-1 flex items-center gap-1"><Sparkles className="w-3 h-3" /> Coming soon</p>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
