import React from 'react';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AuthProvider } from '@/hooks/use-auth';
import { Shell } from '@/components/layout/Shell';

// Pages
import Home from '@/pages/Home';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Dashboard from '@/pages/Dashboard';
import Wizard from '@/pages/Wizard';
import AdvisoryDetail from '@/pages/AdvisoryDetail';
import History from '@/pages/History';
import Farms from '@/pages/Farms';
import FarmForm from '@/pages/FarmForm';
import Crops from '@/pages/Crops';
import CropDetail from '@/pages/CropDetail';
import Profile from '@/pages/Profile';
import NotFound from '@/pages/not-found';

const queryClient = new QueryClient();

// Protected Layout that includes the Sidebar
function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}

// Public Layout with the standard site header
function PublicLayout({ children }: { children: React.ReactNode }) {
  // Shell already has conditional logic for navbar/sidebar depending on location, 
  // but wait, Home has its own Shell/header. Let's just render the component for Home.
  // Actually, Shell is primarily the sidebar dashboard layout. Home is standalone.
  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/crops">
        {() => (
          <ProtectedLayout>
            <Crops />
          </ProtectedLayout>
        )}
      </Route>
      <Route path="/crops/:slug">
        {() => (
          <ProtectedLayout>
            <CropDetail />
          </ProtectedLayout>
        )}
      </Route>
      
      {/* Protected Routes */}
      <Route path="/dashboard"><ProtectedLayout><Dashboard /></ProtectedLayout></Route>
      <Route path="/advisory/new"><ProtectedLayout><Wizard /></ProtectedLayout></Route>
      <Route path="/advisory/history"><ProtectedLayout><History /></ProtectedLayout></Route>
      <Route path="/advisory/:id"><ProtectedLayout><AdvisoryDetail /></ProtectedLayout></Route>
      
      <Route path="/farms"><ProtectedLayout><Farms /></ProtectedLayout></Route>
      <Route path="/farms/new"><ProtectedLayout><FarmForm /></ProtectedLayout></Route>
      <Route path="/farms/:id/edit"><ProtectedLayout><FarmForm /></ProtectedLayout></Route>
      
      <Route path="/profile"><ProtectedLayout><Profile /></ProtectedLayout></Route>
      
      <Route>
        {() => (
          <ProtectedLayout>
            <NotFound />
          </ProtectedLayout>
        )}
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
