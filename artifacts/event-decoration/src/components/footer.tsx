import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-sidebar text-sidebar-foreground pt-16 pb-8 border-t border-sidebar-border mt-auto">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="font-serif text-2xl font-bold text-sidebar-primary mb-4">CelebrationCraft</h3>
          <p className="text-sm text-sidebar-foreground/80 leading-relaxed mb-6">
            Crafting unforgettable memories through luxury event decorations for your most cherished moments.
          </p>
        </div>
        
        <div>
          <h4 className="font-bold mb-4 tracking-wide uppercase text-sm">Quick Links</h4>
          <ul className="space-y-2 text-sm text-sidebar-foreground/80">
            <li><Link href="/about" className="hover:text-sidebar-primary transition-colors">About Us</Link></li>
            <li><Link href="/gallery" className="hover:text-sidebar-primary transition-colors">Our Gallery</Link></li>
            <li><Link href="/contact" className="hover:text-sidebar-primary transition-colors">Contact</Link></li>
            <li><Link href="/faq" className="hover:text-sidebar-primary transition-colors">FAQs</Link></li>
          </ul>
        </div>
        
        <div>
          <h4 className="font-bold mb-4 tracking-wide uppercase text-sm">Events</h4>
          <ul className="space-y-2 text-sm text-sidebar-foreground/80">
            <li><Link href="/events/wedding" className="hover:text-sidebar-primary transition-colors">Weddings</Link></li>
            <li><Link href="/events/birthdays" className="hover:text-sidebar-primary transition-colors">Birthdays</Link></li>
            <li><Link href="/events/anniversaries" className="hover:text-sidebar-primary transition-colors">Anniversaries</Link></li>
            <li><Link href="/events" className="hover:text-sidebar-primary transition-colors">View All Events</Link></li>
          </ul>
        </div>
        
        <div>
          <h4 className="font-bold mb-4 tracking-wide uppercase text-sm">Support</h4>
          <ul className="space-y-2 text-sm text-sidebar-foreground/80">
            <li><Link href="/terms" className="hover:text-sidebar-primary transition-colors">Terms of Service</Link></li>
            <li><Link href="/privacy" className="hover:text-sidebar-primary transition-colors">Privacy Policy</Link></li>
            <li><Link href="/cancellation" className="hover:text-sidebar-primary transition-colors">Cancellation Policy</Link></li>
          </ul>
        </div>
      </div>
      
      <div className="container mx-auto px-4 mt-12 pt-8 border-t border-sidebar-border flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-sm text-sidebar-foreground/60">
          © {new Date().getFullYear()} CelebrationCraft. All rights reserved.
        </p>
        <div className="flex gap-4">
          {/* Payment icons placeholder */}
          <div className="h-6 w-10 bg-sidebar-border rounded"></div>
          <div className="h-6 w-10 bg-sidebar-border rounded"></div>
          <div className="h-6 w-10 bg-sidebar-border rounded"></div>
        </div>
      </div>
    </footer>
  );
}
