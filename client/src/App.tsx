import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import CompanyPage from "@/pages/company";
import ProductsPage from "@/pages/products";
import DocumentsPage from "@/pages/documents";
import ApplicationsPage from "@/pages/applications";
import RenewalsPage from "@/pages/renewals";
import LicensesPage from "@/pages/licenses";
import ActivityPage from "@/pages/activity";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/company" component={CompanyPage} />

      <Route path="/pharma/products">{() => <ProductsPage division="pharma" />}</Route>
      <Route path="/pharma/documents">{() => <DocumentsPage division="pharma" />}</Route>
      <Route path="/pharma/applications">{() => <ApplicationsPage division="pharma" />}</Route>
      <Route path="/pharma/renewals">{() => <RenewalsPage division="pharma" />}</Route>
      <Route path="/pharma/licenses">{() => <LicensesPage division="pharma" />}</Route>

      <Route path="/nutra/products">{() => <ProductsPage division="nutra" />}</Route>
      <Route path="/nutra/documents">{() => <DocumentsPage division="nutra" />}</Route>
      <Route path="/nutra/applications">{() => <ApplicationsPage division="nutra" />}</Route>
      <Route path="/nutra/renewals">{() => <RenewalsPage division="nutra" />}</Route>
      <Route path="/nutra/licenses">{() => <LicensesPage division="nutra" />}</Route>

      <Route path="/devices/products">{() => <ProductsPage division="devices" />}</Route>
      <Route path="/devices/documents">{() => <DocumentsPage division="devices" />}</Route>
      <Route path="/devices/applications">{() => <ApplicationsPage division="devices" />}</Route>
      <Route path="/devices/renewals">{() => <RenewalsPage division="devices" />}</Route>
      <Route path="/devices/licenses">{() => <LicensesPage division="devices" />}</Route>

      <Route path="/activity" component={ActivityPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <SidebarProvider style={style as React.CSSProperties}>
            <div className="flex h-screen w-full">
              <AppSidebar />
              <div className="flex flex-col flex-1 min-w-0">
                <header className="flex items-center justify-between gap-2 p-2 border-b sticky top-0 z-50 bg-background">
                  <SidebarTrigger data-testid="button-sidebar-toggle" />
                  <ThemeToggle />
                </header>
                <main className="flex-1 overflow-auto">
                  <Router />
                </main>
              </div>
            </div>
          </SidebarProvider>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
