import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Star, Users, Award, Sparkles, Clock } from "lucide-react";

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(330,30%,10%)] via-[hsl(300,35%,18%)] to-[hsl(340,60%,20%)]" />
        <div className="relative z-10 container mx-auto px-4 text-center">
          <Badge className="mb-6 bg-white/10 text-white border-white/20">Our Story</Badge>
          <h1 className="font-serif text-5xl md:text-6xl font-bold text-white mb-6">
            Crafting Memories<br />
            <span style={{ background: 'linear-gradient(135deg, hsl(40,80%,60%), hsl(340,70%,60%))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Since 2018
            </span>
          </h1>
          <p className="text-white/80 text-xl max-w-2xl mx-auto leading-relaxed">
            We started with a simple belief: every Indian family deserves to celebrate their most precious moments in absolute beauty, without the stress of planning.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">Our Mission</Badge>
              <h2 className="font-serif text-3xl font-bold mb-6">Where Every Celebration Becomes a Masterpiece</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                CelebrationCraft was born from a passion for Indian culture and its rich tradition of celebration. We believe that every ceremony — from a child's first rice ceremony to a grand wedding — deserves to be adorned with the same love and dedication that goes into planning it.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Our team of professional decorators brings years of experience, an eye for detail, and a deep understanding of Indian aesthetics to create spaces that take your breath away.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Heart, value: "500+", label: "Happy Families" },
                { icon: Star, value: "4.9", label: "Average Rating" },
                { icon: Users, value: "50+", label: "Expert Decorators" },
                { icon: Award, value: "6+", label: "Years of Excellence" },
              ].map(({ icon: Icon, value, label }) => (
                <div key={label} className="bg-card border border-border rounded-xl p-6 text-center">
                  <Icon className="w-8 h-8 text-primary mx-auto mb-3" />
                  <div className="font-serif text-3xl font-bold text-primary mb-1">{value}</div>
                  <p className="text-sm text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">Our Values</Badge>
            <h2 className="font-serif text-3xl md:text-4xl font-bold">What We Stand For</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              { icon: Sparkles, title: "Creativity First", desc: "Every decoration is a unique creation, never a template. We listen to your vision and bring it to life." },
              { icon: Clock, title: "On-Time, Always", desc: "We understand that events run on schedules. Our teams are always on-site well before your guests arrive." },
              { icon: Heart, title: "Made with Love", desc: "We treat your celebration as if it were our own family's. Every flower, every light, placed with care." },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-card border border-border rounded-2xl p-8 text-center">
                <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-serif text-xl font-bold mb-3">{title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">The Team</Badge>
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">The Faces Behind the Magic</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Our diverse team of decorators, coordinators, and artists bring together decades of combined experience in Indian event decoration.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: "Priya Sharma", role: "Lead Designer", emoji: "👩‍🎨" },
              { name: "Rohit Verma", role: "Floral Expert", emoji: "🌸" },
              { name: "Ananya Patel", role: "Event Coordinator", emoji: "📋" },
              { name: "Suresh Kumar", role: "Lighting Specialist", emoji: "💡" },
            ].map(({ name, role, emoji }) => (
              <div key={name} className="text-center">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3 text-3xl">
                  {emoji}
                </div>
                <h3 className="font-medium text-sm">{name}</h3>
                <p className="text-xs text-muted-foreground mt-1">{role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Journey */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">Our Journey</Badge>
            <h2 className="font-serif text-3xl md:text-4xl font-bold">How We Got Here</h2>
          </div>
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />
            <div className="space-y-8">
              {[
                { year: "2018", title: "The Beginning", desc: "Started with 3 decorators and a dream to make every Indian celebration beautiful." },
                { year: "2020", title: "Going Digital", desc: "Launched our online platform, making it easy for families to book professional decoration from home." },
                { year: "2022", title: "Expanding Across India", desc: "Grew to 15+ cities with a team of 50+ verified decorators and 1000+ happy events." },
                { year: "2024", title: "Revolutionizing Celebrations", desc: "Introduced 15 specialized event categories and a marketplace model connecting families with the best local decorators." },
              ].map(({ year, title, desc }) => (
                <div key={year} className="flex gap-8 relative">
                  <div className="flex-none w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-xs font-bold z-10" />
                  <div className="pb-4">
                    <p className="text-xs text-muted-foreground mb-1">{year}</p>
                    <h3 className="font-serif font-bold text-lg mb-2">{title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-primary to-accent text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">Ready to Work with Us?</h2>
          <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto">Join hundreds of families who trusted CelebrationCraft to make their celebrations unforgettable.</p>
          <div className="flex gap-4 justify-center">
            <Button size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90" asChild>
              <Link href="/events">Explore Packages</Link>
            </Button>
            <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10" asChild>
              <Link href="/contact">Contact Us</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
