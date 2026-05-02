import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { Header } from "./components/header";
import { Footer } from "./components/footer";

import Home from "./pages/home";
import Events from "./pages/events";
import EventCategory from "./pages/event-category";
import ProductDetail from "./pages/product-detail";
import Cart from "./pages/cart";
import Checkout from "./pages/checkout";
import AuthPage from "./pages/auth";
import SearchPage from "./pages/search";
import Gallery from "./pages/gallery";
import Contact from "./pages/contact";
import About from "./pages/about";

import ProfileLayout from "./pages/profile/layout";
import ProfileIndex from "./pages/profile/index";
import ProfileOrders from "./pages/profile/orders";
import ProfileOrderDetail from "./pages/profile/order-detail";
import ProfileWishlist from "./pages/profile/wishlist";
import ProfileAddresses from "./pages/profile/addresses";
import ProfileNotifications from "./pages/profile/notifications";

import AdminLayout from "./pages/admin/layout";
import AdminDashboard from "./pages/admin/index";
import AdminOrders from "./pages/admin/orders";
import AdminProducts from "./pages/admin/products";
import AdminCategories from "./pages/admin/categories";
import AdminCoupons from "./pages/admin/coupons";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function Router() {
  return (
    <Switch>
      {/* Auth */}
      <Route path="/auth/login" component={AuthPage} />

      {/* Admin (no header/footer) */}
      <Route path="/admin/orders">
        <AdminLayout><AdminOrders /></AdminLayout>
      </Route>
      <Route path="/admin/products">
        <AdminLayout><AdminProducts /></AdminLayout>
      </Route>
      <Route path="/admin/categories">
        <AdminLayout><AdminCategories /></AdminLayout>
      </Route>
      <Route path="/admin/coupons">
        <AdminLayout><AdminCoupons /></AdminLayout>
      </Route>
      <Route path="/admin">
        <AdminLayout><AdminDashboard /></AdminLayout>
      </Route>

      {/* Main layout */}
      <Route>
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-1 pt-16">
            <Switch>
              <Route path="/" component={Home} />
              <Route path="/events/:slug" component={EventCategory} />
              <Route path="/events" component={Events} />
              <Route path="/products/:id" component={ProductDetail} />
              <Route path="/cart" component={Cart} />
              <Route path="/checkout" component={Checkout} />
              <Route path="/search" component={SearchPage} />
              <Route path="/gallery" component={Gallery} />
              <Route path="/contact" component={Contact} />
              <Route path="/about" component={About} />

              {/* Profile */}
              <Route path="/profile/orders/:id">
                {(params) => <ProfileLayout><ProfileOrderDetail /></ProfileLayout>}
              </Route>
              <Route path="/profile/orders">
                <ProfileLayout><ProfileOrders /></ProfileLayout>
              </Route>
              <Route path="/profile/wishlist">
                <ProfileLayout><ProfileWishlist /></ProfileLayout>
              </Route>
              <Route path="/profile/addresses">
                <ProfileLayout><ProfileAddresses /></ProfileLayout>
              </Route>
              <Route path="/profile/notifications">
                <ProfileLayout><ProfileNotifications /></ProfileLayout>
              </Route>
              <Route path="/profile">
                <ProfileLayout><ProfileIndex /></ProfileLayout>
              </Route>

              <Route component={NotFound} />
            </Switch>
          </main>
          <Footer />
        </div>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
