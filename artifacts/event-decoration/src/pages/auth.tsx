import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuthStore } from "@/stores/auth";

export default function AuthPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { login } = useAuthStore();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email) { toast({ title: "Email required", variant: "destructive" }); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, password: form.password, name: form.name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      const user = data.user;
      const token = btoa(JSON.stringify(user));
      localStorage.setItem("auth_token", token);
      login({ ...user, fullName: user.name });
      toast({ title: isLogin ? "Welcome back!" : "Account created!", description: `Hello, ${user.name || user.email}` });
      setLocation("/");
    } catch (err) {
      toast({ title: "Error", description: String(err), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[hsl(330,30%,10%)] via-[hsl(300,35%,15%)] to-[hsl(340,60%,18%)]" />
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="absolute rounded-full opacity-10" style={{
            width: `${60 + Math.random() * 100}px`, height: `${60 + Math.random() * 100}px`,
            left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`,
            background: i % 2 === 0 ? 'hsl(40,80%,50%)' : 'hsl(340,70%,35%)',
            animation: `pulse 3s ease-in-out infinite`, animationDelay: `${i * 0.5}s`,
          }} />
        ))}
      </div>

      <div className="relative z-10 w-full max-w-md mx-4">
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <h1 className="font-serif text-3xl font-bold text-white mb-1">CelebrationCraft</h1>
            <p className="text-white/70 text-sm">{isLogin ? "Welcome back" : "Create your account"}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <Label className="text-white/80 text-sm mb-1 block">Full Name</Label>
                <Input
                  placeholder="Your name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-white/50"
                  data-testid="input-name"
                />
              </div>
            )}
            <div>
              <Label className="text-white/80 text-sm mb-1 block">Email Address</Label>
              <Input
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-white/50"
                required
                data-testid="input-email"
              />
            </div>
            <div>
              <Label className="text-white/80 text-sm mb-1 block">Password</Label>
              <Input
                type="password"
                placeholder="Enter password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-white/50"
                data-testid="input-password"
              />
            </div>
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 mt-2" size="lg" disabled={loading} data-testid="button-submit-auth">
              {loading ? "Please wait..." : isLogin ? "Sign In" : "Create Account"}
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/20" /></div>
            <div className="relative flex justify-center text-xs"><span className="bg-transparent px-2 text-white/50">or</span></div>
          </div>

          <Button variant="outline" className="w-full bg-white/10 border-white/20 text-white hover:bg-white/20" data-testid="button-google-auth">
            Continue with Google
          </Button>

          <p className="text-center text-white/60 text-sm mt-6">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button onClick={() => setIsLogin(!isLogin)} className="text-secondary hover:text-secondary/80 font-medium" data-testid="button-toggle-auth">
              {isLogin ? "Sign up" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
