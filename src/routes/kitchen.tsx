import { createFileRoute, Outlet, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { RouteGuard } from "@/components/route-guard";
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarGroup, SidebarGroupLabel, SidebarGroupContent } from "@/components/ui/sidebar";
import { Activity, LayoutDashboard, ClipboardList, Kanban, Package, Truck, BarChart3, LogOut } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/kitchen")({
  component: KitchenLayout,
});

const navItems = [
  { to: "/kitchen", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/kitchen/orders", label: "Incoming Orders", icon: ClipboardList },
  { to: "/kitchen/board", label: "Prep Board", icon: Kanban },
  { to: "/kitchen/inventory", label: "Inventory", icon: Package },
  { to: "/kitchen/dispatch", label: "Delivery Dispatch", icon: Truck },
  { to: "/kitchen/analytics", label: "Kitchen Analytics", icon: BarChart3 },
];

function KitchenLayout() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    toast.success("Logged out");
    navigate({ to: "/login" });
  }

  return (
    <RouteGuard role="kitchen">
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-muted/30">
        <Sidebar collapsible="icon">
          <SidebarHeader>
            <Link to="/" className="flex items-center gap-2 font-semibold px-2 py-2">
              <span className="grid place-items-center h-8 w-8 rounded-xl bg-orange-600 text-white">
                <Activity className="h-4 w-4" />
              </span>
              <span className="group-data-[collapsible=icon]:hidden">MediMeal</span>
            </Link>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Kitchen Portal</SidebarGroupLabel>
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
            <span className="text-sm font-medium text-muted-foreground">Kitchen Dashboard</span>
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
