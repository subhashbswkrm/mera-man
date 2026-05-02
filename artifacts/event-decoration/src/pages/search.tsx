import { useState } from "react";
import { useSearch, getSearchQueryKey } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product-card";
import { Link } from "wouter";
import { SearchIcon } from "lucide-react";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [tab, setTab] = useState<"all" | "products" | "categories">("all");

  const { data, isLoading } = useSearch(
    { q: submitted, type: tab },
    { query: { enabled: submitted.length >= 2, queryKey: getSearchQueryKey({ q: submitted, type: tab }) } }
  );

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); if (query.trim().length >= 2) setSubmitted(query.trim()); };

  const products = data?.products || [];
  const categories = data?.categories || [];

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-br from-primary/5 to-secondary/5 border-b border-border py-16">
        <div className="container mx-auto px-4 max-w-2xl text-center">
          <h1 className="font-serif text-4xl font-bold mb-6">Search</h1>
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input
              placeholder="Search decoration packages, event categories..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="text-base h-12"
              data-testid="input-search"
            />
            <Button type="submit" size="lg" className="h-12" data-testid="button-search">
              <SearchIcon className="w-5 h-5" />
            </Button>
          </form>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        {submitted && (
          <>
            <div className="flex items-center gap-2 mb-6 flex-wrap">
              {["all", "products", "categories"].map((t) => (
                <Button key={t} variant={tab === t ? "default" : "outline"} size="sm" onClick={() => setTab(t as typeof tab)} data-testid={`tab-${t}`}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                  {t === "products" && data?.productCount ? ` (${data.productCount})` : ""}
                  {t === "categories" && data?.categoryCount ? ` (${data.categoryCount})` : ""}
                </Button>
              ))}
              <span className="text-sm text-muted-foreground ml-2">Results for "{submitted}"</span>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => <div key={i} className="aspect-[4/5] bg-muted rounded-xl animate-pulse" />)}
              </div>
            ) : (
              <div className="space-y-12">
                {(tab === "all" || tab === "categories") && categories.length > 0 && (
                  <div>
                    <h2 className="font-serif text-xl font-bold mb-4">Event Categories</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {categories.map((cat) => (
                        <Link key={cat.id} href={`/events/${cat.slug}`} data-testid={`card-category-${cat.id}`}>
                          <div className="group relative overflow-hidden rounded-xl aspect-video cursor-pointer">
                            {cat.coverImageUrl ? (
                              <img src={cat.coverImageUrl} alt={cat.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                            ) : <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20" />}
                            <div className="absolute inset-0 bg-black/50" />
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-white font-serif font-bold text-sm text-center px-2">{cat.name}</span>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {(tab === "all" || tab === "products") && products.length > 0 && (
                  <div>
                    <h2 className="font-serif text-xl font-bold mb-4">Packages</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                      {products.map((p) => (
                        <div key={p.id} data-testid={`card-product-${p.id}`}><ProductCard product={p} /></div>
                      ))}
                    </div>
                  </div>
                )}

                {!isLoading && products.length === 0 && categories.length === 0 && (
                  <div className="text-center py-16">
                    <p className="font-serif text-2xl text-muted-foreground mb-3">No results found</p>
                    <p className="text-muted-foreground">Try a different search term like "birthday", "wedding", or "mehendi".</p>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {!submitted && (
          <div className="text-center py-16">
            <SearchIcon className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-30" />
            <p className="text-muted-foreground">Enter a search term to find decoration packages or event categories.</p>
            <div className="flex flex-wrap justify-center gap-2 mt-6">
              {["Wedding", "Birthday", "Mehendi", "Proposal", "Baby Shower"].map((s) => (
                <button key={s} onClick={() => { setQuery(s); setSubmitted(s); }} className="px-4 py-2 bg-muted hover:bg-muted/80 rounded-full text-sm transition-colors" data-testid={`suggestion-${s.toLowerCase().replace(/\s/g,'-')}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
