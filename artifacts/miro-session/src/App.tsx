import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/auth-context";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import HistoryList from "@/pages/history-list";
import ViewSession from "@/pages/view-session";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Methods from "@/pages/methods";
import Scenarios from "@/pages/scenarios";
import LspPage from "@/pages/lsp";
import QuestionsPage from "@/pages/questions";
import LibraryPage from "@/pages/library";
import AdminPage from "@/pages/admin";
import AdminLoginPage from "@/pages/admin-login";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  if (!user) return <Redirect to="/register" />;
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/library"><ProtectedRoute component={LibraryPage} /></Route>
      <Route path="/methods"><ProtectedRoute component={Methods} /></Route>
      <Route path="/scenarios"><ProtectedRoute component={Scenarios} /></Route>
      <Route path="/lsp"><ProtectedRoute component={LspPage} /></Route>
      <Route path="/questions"><ProtectedRoute component={QuestionsPage} /></Route>
      <Route path="/history"><ProtectedRoute component={HistoryList} /></Route>
      <Route path="/history/:id"><ProtectedRoute component={ViewSession} /></Route>
      <Route path="/admin"><ProtectedRoute component={AdminPage} /></Route>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/admin-login" component={AdminLoginPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
