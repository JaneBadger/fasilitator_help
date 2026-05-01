import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/auth-context";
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

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/library" component={LibraryPage} />
      <Route path="/methods" component={Methods} />
      <Route path="/scenarios" component={Scenarios} />
      <Route path="/lsp" component={LspPage} />
      <Route path="/questions" component={QuestionsPage} />
      <Route path="/history" component={HistoryList} />
      <Route path="/history/:id" component={ViewSession} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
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
