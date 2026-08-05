import React from 'react';
import { Link, useLocation } from 'wouter';
import { useAuth } from '@/hooks/use-auth';
import { 
  Sprout, 
  LayoutDashboard, 
  FileText, 
  History, 
  Map, 
  LogOut, 
  User,
  Leaf,
  Menu
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useLogout } from '@workspace/api-client-react';

const NavItems = () => {
  const [location] = useLocation();
  const navLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/advisory/new', label: 'New Advisory', icon: Sprout },
    { href: '/advisory/history', label: 'History', icon: History },
    { href: '/farms', label: 'My Farms', icon: Map },
    { href: '/crops', label: 'Crop Library', icon: Leaf },
    { href: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="space-y-1">
      {navLinks.map((link) => {
        const Icon = link.icon;
        const isActive = location === link.href || (location.startsWith(link.href) && link.href !== '/dashboard');
        
        return (
          <Link key={link.href} href={link.href}>
            <Button 
              variant={isActive ? "secondary" : "ghost"} 
              className={`w-full justify-start ${isActive ? 'bg-primary/10 text-primary hover:bg-primary/15' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <Icon className="w-5 h-5 mr-3" />
              {link.label}
            </Button>
          </Link>
        );
      })}
    </div>
  );
};

export function Shell({ children }: { children: React.ReactNode }) {
  const { user, logout, isLoading } = useAuth();
  const logoutMutation = useLogout();
  const [location, setLocation] = useLocation();

  // Redirect if not logged in (unless on public routes)
  React.useEffect(() => {
    if (!isLoading && !user) {
      const publicRoutes = ['/', '/login', '/register'];
      const isPublic = publicRoutes.includes(location) || location.startsWith('/crops') || location.startsWith('/share/');
      if (!isPublic) {
        setLocation('/login');
      }
    }
  }, [user, isLoading, location, setLocation]);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center"><Sprout className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch (e) {
      // Ignore
    } finally {
      logout();
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row bg-background">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 border-b bg-card">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-primary text-primary-foreground flex items-center justify-center">
            <Sprout className="w-5 h-5" />
          </div>
          <span className="font-serif font-bold text-lg text-primary">AgriAdvisor</span>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0 pt-12 flex flex-col h-full border-r-0">
            <div className="px-4 py-2 border-b mb-4">
              <p className="font-medium text-sm truncate">{user?.fullName}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
            <div className="px-2 flex-1">
              <NavItems />
            </div>
            <div className="p-4 border-t">
              <Button variant="ghost" className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10" onClick={handleLogout}>
                <LogOut className="w-5 h-5 mr-3" />
                Sign Out
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r bg-card h-screen sticky top-0 shrink-0">
        <div className="p-6">
          <Link href="/dashboard" className="flex items-center gap-3 cursor-pointer">
            <div className="w-10 h-10 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shadow-sm">
              <Sprout className="w-6 h-6" />
            </div>
            <span className="font-serif font-bold text-2xl tracking-tight text-primary">AgriAdvisor</span>
          </Link>
        </div>
        
        <div className="px-3 flex-1 overflow-y-auto">
          <div className="mb-6 px-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Menu</p>
            <NavItems />
          </div>
        </div>
        
        <div className="p-4 border-t bg-muted/30">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
              {user?.fullName.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate text-foreground">{user?.fullName}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
          <Button variant="outline" className="w-full justify-start text-muted-foreground" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {children}
      </main>
    </div>
  );
}
