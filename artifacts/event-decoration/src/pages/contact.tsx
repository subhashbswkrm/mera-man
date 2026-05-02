import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useSubmitContact } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Phone, Mail, MapPin, Clock, Check } from "lucide-react";

export default function Contact() {
  const { toast } = useToast();
  const submit = useSubmitContact();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", eventType: "", eventDate: "", budgetRange: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName || !form.email || !form.message) {
      toast({ title: "Please fill required fields", variant: "destructive" });
      return;
    }
    submit.mutate({ data: form as any }, {
      onSuccess: () => { setSubmitted(true); toast({ title: "Message sent!", description: "We'll get back to you within 2 hours." }); },
      onError: () => toast({ title: "Failed to send", description: "Please try again.", variant: "destructive" }),
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-br from-primary/5 to-secondary/5 border-b border-border py-16">
        <div className="container mx-auto px-4 text-center">
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">Get in Touch</Badge>
          <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">Contact Us</h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">Let's talk about your dream event. Our team is ready to help you create something truly magical.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="grid lg:grid-cols-[1fr_1.5fr] gap-12 max-w-5xl mx-auto">
          {/* Info */}
          <div>
            <h2 className="font-serif text-2xl font-bold mb-8">We'd love to hear from you</h2>
            <div className="space-y-6">
              {[
                { icon: Phone, label: "Phone", value: "+91 98765 43210" },
                { icon: Mail, label: "Email", value: "hello@celebrationcraft.in" },
                { icon: MapPin, label: "Office", value: "MG Road, Bengaluru, Karnataka 560001" },
                { icon: Clock, label: "Working Hours", value: "Mon–Sat: 9 AM – 8 PM\nSun: 10 AM – 5 PM" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-none">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm mb-1">{label}</p>
                    <p className="text-muted-foreground text-sm whitespace-pre-line">{value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 p-6 bg-primary/5 border border-primary/10 rounded-xl">
              <h3 className="font-serif font-bold mb-3">Why Choose CelebrationCraft?</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {["500+ successful events decorated", "Professional in-house decorators", "On-time setup guarantee", "Free consultation for packages above ₹10,000"].map((s) => (
                  <li key={s} className="flex items-start gap-2"><Check className="w-4 h-4 text-primary flex-none mt-0.5" />{s}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Form */}
          {submitted ? (
            <div className="flex items-center justify-center">
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Check className="w-10 h-10 text-green-500" />
                </div>
                <h2 className="font-serif text-2xl font-bold mb-3">Message Sent!</h2>
                <p className="text-muted-foreground">Thank you for reaching out. Our team will contact you within 2 hours.</p>
                <Button className="mt-6" onClick={() => setSubmitted(false)} data-testid="button-send-another">Send Another Message</Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl p-8 space-y-5">
              <h2 className="font-serif text-xl font-bold mb-2">Send us a message</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label className="mb-2 block">Full Name *</Label>
                  <Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Your name" required data-testid="input-name" />
                </div>
                <div>
                  <Label className="mb-2 block">Email *</Label>
                  <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="your@email.com" required data-testid="input-email" />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label className="mb-2 block">Phone</Label>
                  <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 00000 00000" data-testid="input-phone" />
                </div>
                <div>
                  <Label className="mb-2 block">Event Type</Label>
                  <Select value={form.eventType} onValueChange={(v) => setForm({ ...form, eventType: v })}>
                    <SelectTrigger data-testid="select-event-type"><SelectValue placeholder="Select event" /></SelectTrigger>
                    <SelectContent>
                      {["Wedding", "Birthday", "Engagement", "Anniversary", "Baby Shower", "Mehendi", "Haldi", "Other"].map((e) => (
                        <SelectItem key={e} value={e.toLowerCase()}>{e}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label className="mb-2 block">Event Date</Label>
                  <Input type="date" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} min={new Date().toISOString().split("T")[0]} data-testid="input-event-date" />
                </div>
                <div>
                  <Label className="mb-2 block">Budget Range</Label>
                  <Select value={form.budgetRange} onValueChange={(v) => setForm({ ...form, budgetRange: v })}>
                    <SelectTrigger data-testid="select-budget"><SelectValue placeholder="Select budget" /></SelectTrigger>
                    <SelectContent>
                      {["Under ₹10,000", "₹10,000–₹25,000", "₹25,000–₹50,000", "₹50,000–₹1 Lakh", "Above ₹1 Lakh"].map((b) => (
                        <SelectItem key={b} value={b}>{b}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label className="mb-2 block">Message *</Label>
                <Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us about your event vision..." rows={5} required data-testid="input-message" />
              </div>
              <Button type="submit" size="lg" className="w-full" disabled={submit.isPending} data-testid="button-submit">
                {submit.isPending ? "Sending..." : "Send Message"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
