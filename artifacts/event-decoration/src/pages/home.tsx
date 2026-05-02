import { Link } from "wouter";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductCard } from "@/components/product-card";
import { ArrowRight, Star, Clock, ShieldCheck, Phone } from "lucide-react";
import { useListCategories, useListFeaturedProducts, useListGallery, useGetStats } from "@workspace/api-client-react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        let start = 0;
        const duration = 2000;
        const step = target / (duration / 16);
        const timer = setInterval(() => {
          start += step;
          if (start >= target) { start = target; clearInterval(timer); }
          setCount(Math.floor(start));
        }, 16);
      }
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

export default function Home() {
  const { data: categories } = useListCategories();
  const { data: featured } = useListFeaturedProducts({ limit: 8 });
  const { data: gallery } = useListGallery({ featured: true, limit: 9 });
  const { data: stats } = useGetStats();

  const [emblaRef] = useEmblaCarousel({ loop: true }, [Autoplay({ delay: 3000 })]);

  const eventCategories = categories || [];
  const featuredProducts = featured || [];
  const galleryItems = gallery || [];
  const siteStats = stats;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero */}
      <section className="relative h-[92vh] min-h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(330,30%,10%)] via-[hsl(300,35%,15%)] to-[hsl(340,60%,18%)]" />
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="absolute rounded-full opacity-20" style={{
              width: `${Math.random() * 80 + 20}px`,
              height: `${Math.random() * 80 + 20}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background: i % 3 === 0 ? 'hsl(40,80%,50%)' : i % 3 === 1 ? 'hsl(340,70%,35%)' : 'hsl(300,40%,30%)',
              animation: `float ${3 + Math.random() * 4}s ease-in-out infinite alternate`,
              animationDelay: `${Math.random() * 3}s`,
            }} />
          ))}
        </div>
        <div className="relative z-10 container mx-auto px-4 text-center">
          <Badge className="mb-6 bg-secondary/20 text-secondary border-secondary/30 text-sm px-4 py-1" data-testid="badge-hero">
            Premium Indian Event Decoration
          </Badge>
          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-bold mb-6 leading-tight" style={{ color: 'hsl(40,33%,98%)' }}>
            Make Every<br />
            <span style={{ background: 'linear-gradient(135deg, hsl(40,80%,60%), hsl(340,70%,60%))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Moment Magical
            </span>
          </h1>
          <p className="text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed" style={{ color: 'hsl(40,20%,85%)' }}>
            Where Indian families trust their most cherished celebrations — from intimate anniversaries to grand wedding receptions.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" className="text-base px-8 py-6 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg" asChild data-testid="button-explore-packages">
              <Link href="/events">Explore Packages <ArrowRight className="ml-2 w-4 h-4" /></Link>
            </Button>
            <Button size="lg" variant="outline" className="text-base px-8 py-6 border-white/30 text-white hover:bg-white/10" asChild data-testid="button-view-gallery">
              <Link href="/gallery">View Gallery</Link>
            </Button>
          </div>
          <div className="mt-16 flex items-center justify-center gap-8 md:gap-16 flex-wrap">
            {[
              { icon: ShieldCheck, label: "Verified Decorators" },
              { icon: Star, label: "5-Star Rated" },
              { icon: Clock, label: "On-Time Delivery" },
              { icon: Phone, label: "24/7 Support" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-white/70">
                <Icon className="w-5 h-5 text-secondary" />
                <span className="text-sm">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      {siteStats && (
        <section className="py-16 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="font-serif text-4xl md:text-5xl font-bold text-secondary mb-2">
                  <AnimatedCounter target={siteStats.eventsDecorated} suffix="+" />
                </div>
                <p className="text-primary-foreground/80 text-sm">Events Decorated</p>
              </div>
              <div>
                <div className="font-serif text-4xl md:text-5xl font-bold text-secondary mb-2">
                  <AnimatedCounter target={siteStats.uniquePackages} suffix="+" />
                </div>
                <p className="text-primary-foreground/80 text-sm">Unique Packages</p>
              </div>
              <div>
                <div className="font-serif text-4xl md:text-5xl font-bold text-secondary mb-2">
                  <AnimatedCounter target={siteStats.eventCategories} />
                </div>
                <p className="text-primary-foreground/80 text-sm">Event Categories</p>
              </div>
              <div>
                <div className="font-serif text-4xl md:text-5xl font-bold text-secondary mb-2">
                  {siteStats.avgRating ? siteStats.avgRating.toFixed(1) : "5.0"}★
                </div>
                <p className="text-primary-foreground/80 text-sm">Average Rating</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Event Categories */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">All Occasions</Badge>
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">Browse by Event</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">From sacred ceremonies to joyful celebrations — we decorate every occasion with love.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {eventCategories.map((cat, i) => (
              <Link key={cat.id} href={`/events/${cat.slug}`} data-testid={`card-category-${cat.id}`}>
                <div className="group relative overflow-hidden rounded-xl aspect-square cursor-pointer" style={{ animationDelay: `${i * 50}ms` }}>
                  {cat.coverImageUrl ? (
                    <img src={cat.coverImageUrl} alt={cat.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-secondary/30" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent group-hover:from-black/80 transition-colors" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="font-serif text-white text-sm md:text-base font-bold leading-tight">{cat.name}</h3>
                    {(cat.productCount ?? 0) > 0 && (
                      <p className="text-white/70 text-xs mt-1">{cat.productCount} packages</p>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="text-center mt-10">
            <Button variant="outline" size="lg" asChild data-testid="button-view-all-events">
              <Link href="/events">View All Categories <ArrowRight className="ml-2 w-4 h-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">Simple Process</Badge>
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">How It Works</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8 relative">
            {[
              { step: "01", title: "Browse & Choose", desc: "Explore our curated decoration packages for every occasion and pick the one that resonates with your vision." },
              { step: "02", title: "Book & Customize", desc: "Select your event date, add special requests, and confirm your booking in minutes." },
              { step: "03", title: "We Set Up, You Celebrate", desc: "Our professional team arrives on time and transforms your venue — you just walk in and enjoy." },
            ].map((item, i) => (
              <div key={i} className="relative text-center p-8 bg-background rounded-2xl shadow-sm border border-border">
                <div className="font-serif text-7xl font-bold text-primary/10 absolute top-4 right-6">{item.step}</div>
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="font-serif text-xl font-bold text-primary">{item.step}</span>
                </div>
                <h3 className="font-serif text-xl font-bold mb-3">{item.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Packages */}
      {featuredProducts.length > 0 && (
        <section className="py-24 bg-background">
          <div className="container mx-auto px-4">
            <div className="flex items-end justify-between mb-12">
              <div>
                <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">Handpicked</Badge>
                <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground">Featured Packages</h2>
              </div>
              <Button variant="ghost" asChild className="hidden md:flex">
                <Link href="/events">View all <ArrowRight className="ml-2 w-4 h-4" /></Link>
              </Button>
            </div>
            <div ref={emblaRef} className="overflow-hidden">
              <div className="flex gap-6">
                {featuredProducts.map((product) => (
                  <div key={product.id} className="flex-none w-72 md:w-80" data-testid={`card-product-${product.id}`}>
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Gallery Preview */}
      {galleryItems.length > 0 && (
        <section className="py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="flex items-end justify-between mb-12">
              <div>
                <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">Our Work</Badge>
                <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground">Gallery</h2>
              </div>
              <Button variant="ghost" asChild className="hidden md:flex">
                <Link href="/gallery">View all <ArrowRight className="ml-2 w-4 h-4" /></Link>
              </Button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
              {galleryItems.slice(0, 9).map((item) => (
                <Link key={item.id} href="/gallery" data-testid={`img-gallery-${item.id}`}>
                  <div className="aspect-square overflow-hidden rounded-xl group">
                    <img src={item.imageUrl} alt={item.caption || "Gallery"} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-24 bg-gradient-to-r from-primary to-accent text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-serif text-4xl md:text-5xl font-bold mb-6">Ready to Create Magic?</h2>
          <p className="text-primary-foreground/80 text-lg mb-10 max-w-xl mx-auto">
            Let our expert decorators transform your vision into an unforgettable celebration.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90" asChild data-testid="button-cta-browse">
              <Link href="/events">Browse All Packages</Link>
            </Button>
            <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10" asChild data-testid="button-cta-contact">
              <Link href="/contact">Talk to an Expert</Link>
            </Button>
          </div>
        </div>
      </section>

      <style>{`
        @keyframes float {
          from { transform: translateY(0px) rotate(0deg); }
          to { transform: translateY(-20px) rotate(180deg); }
        }
      `}</style>
    </div>
  );
}
