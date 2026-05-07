import { createFileRoute, Outlet, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { RouteGuard } from "@/components/route-guard";
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarGroup, SidebarGroupLabel, SidebarGroupContent } from "@/components/ui/sidebar";
import { Activity, LayoutDashboard, UtensilsCrossed, ShoppingCart, Truck, MessageSquareHeart, ClipboardList, Settings, LogOut } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/patient")({
  component: PatientLayout,
});

const navItems = [
  { to: "/patient", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/patient/meals", label: "Browse Meals", icon: UtensilsCrossed },
  { to: "/patient/cart", label: "Cart & Checkout", icon: ShoppingCart },
  { to: "/patient/orders", label: "My Orders", icon: Truck },
  { to: "/patient/diet-plan", label: "Diet Plan", icon: ClipboardList },
  { to: "/patient/feedback", label: "Feedback", icon: MessageSquareHeart },
  { to: "/patient/settings", label: "Profile Settings", icon: Settings },
];

function PatientLayout() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    toast.success("Logged out");
    navigate({ to: "/login" });
  }

  return (
    <RouteGuard role="patient">
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-muted/30">
        <Sidebar collapsible="icon">
          <SidebarHeader>
            <Link to="/" className="flex items-center gap-2 font-semibold px-2 py-2">
              <span className="grid place-items-center h-8 w-8 rounded-xl bg-blue-600 text-white">
                <Activity className="h-4 w-4" />
              </span>
              <span className="group-data-[collapsible=icon]:hidden">MediMeal</span>
            </Link>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Patient Portal</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navItems.map((item) => {
                    const active = item.exact ? path === item.to : path.startsWith(item.to);
                    return (
                      <SidebarMenuItem key={item.to}>
                        <SidebarMenuButton asChild isActive={active}>
                          <Link to={item.to} className="flex items-center gap-2">
                            <item.icon className="h-4 w-4" />
                            <span>{item.label}</span>
                            {item.to === "/patient/cart" && totalItems > 0 && (
                              <span className="ml-auto h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs grid place-items-center">{totalItems}</span>
                            )}
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <div className="p-2 mt-auto">
            <Button variant="ghost" size="sm" className="w-full justify-start gap-2 text-muted-foreground" onClick={handleLogout}>
              <LogOut className="h-4 w-4" /><span className="group-data-[collapsible=icon]:hidden">Logout</span>
            </Button>
          </div>
        </Sidebar>
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 border-b border-border/60 bg-background/80 backdrop-blur flex items-center justify-between px-6">
            <span className="text-sm font-medium text-muted-foreground">Patient Dashboard</span>
            <span className="text-sm font-semibold">{user?.name}</span>
          </header>
          <main className="flex-1 p-4 md:p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
    </RouteGuard>
  );
}
