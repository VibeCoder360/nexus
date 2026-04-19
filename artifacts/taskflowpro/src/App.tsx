import { useEffect, useRef } from "react";
import { ClerkProvider, SignIn, SignUp, Show, useClerk } from '@clerk/react';
import { Switch, Route, useLocation, Router as WouterRouter, Redirect, Link } from 'wouter';
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";

import LandingPage from "./pages/Landing";
import UserPortal from "./pages/UserPortal";
import CheckoutSuccess from "./pages/CheckoutSuccess";
import CheckoutCancel from "./pages/CheckoutCancel";
import { Navbar } from "./components/layout/Navbar";
import { Footer } from "./components/layout/Footer";

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY in .env file');
}

const clerkAppearance = {
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "hsl(74 100% 50%)",
    colorBackground: "hsl(240 10% 6%)",
    colorInputBackground: "hsl(240 6% 16%)",
    colorText: "hsl(0 0% 98%)",
    colorTextSecondary: "hsl(240 5% 65%)",
    colorInputText: "hsl(0 0% 98%)",
    colorNeutral: "hsl(240 6% 16%)",
    borderRadius: "0.5rem",
    fontFamily: "'Inter', sans-serif",
  },
  elements: {
    rootBox: "w-full",
    cardBox: "border border-[hsl(240,6%,16%)] shadow-2xl rounded-xl w-full overflow-hidden bg-[hsl(240,10%,6%)]",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    
    headerTitle: { color: "hsl(0, 0%, 98%)" },
    headerSubtitle: { color: "hsl(240, 5%, 65%)" },
    socialButtonsBlockButtonText: { color: "hsl(0, 0%, 98%)" },
    formFieldLabel: { color: "hsl(0, 0%, 98%)" },
    footerActionLink: { color: "hsl(74, 100%, 50%)" },
    footerActionText: { color: "hsl(240, 5%, 65%)" },
    dividerText: { color: "hsl(240, 5%, 65%)" },
    identityPreviewEditButton: { color: "hsl(74, 100%, 50%)" },
    formFieldSuccessText: { color: "hsl(74, 100%, 50%)" },
    alertText: { color: "hsl(0, 84.2%, 60.2%)" },
    
    formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90",
    formFieldInput: "border-[hsl(240,6%,16%)] bg-[hsl(240,6%,16%)] focus:ring-[hsl(74,100%,50%)]",
    dividerLine: "bg-[hsl(240,6%,16%)]",
    socialButtonsBlockButton: "border-[hsl(240,6%,16%)] hover:bg-[hsl(240,6%,16%)]",
  },
};

function SignInPage() {
  // To update login providers, app branding, or OAuth settings use the Auth
  // pane in the workspace toolbar. More information can be found in the Replit docs.
  return (
    <div className="flex min-h-[100dvh] flex-col bg-background">
      <Navbar />
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
      </div>
      <Footer />
    </div>
  );
}

function SignUpPage() {
  // To update login providers, app branding, or OAuth settings use the Auth
  // pane in the workspace toolbar. More information can be found in the Replit docs.
  return (
    <div className="flex min-h-[100dvh] flex-col bg-background">
      <Navbar />
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
      </div>
      <Footer />
    </div>
  );
}

function HomeRedirect() {
  return (
    <>
      <Show when="signed-in">
        <Redirect to="/app" />
      </Show>
      <Show when="signed-out">
        <div className="flex min-h-[100dvh] flex-col">
          <Navbar />
          <LandingPage />
          <Footer />
        </div>
      </Show>
    </>
  );
}

function AppProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  return (
    <>
      <Show when="signed-in">
        <div className="flex min-h-[100dvh] flex-col">
          <Navbar />
          <Component />
          <Footer />
        </div>
      </Show>
      <Show when="signed-out">
        <Redirect to="/" />
      </Show>
    </>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        queryClient.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);

  return null;
}

const queryClient = new QueryClient();

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      localization={{
        signIn: {
          start: {
            title: "Welcome back",
            subtitle: "Sign in to access your workspace",
          },
        },
        signUp: {
          start: {
            title: "Start building with precision",
            subtitle: "Create your secure account",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <Switch>
          <Route path="/" component={HomeRedirect} />
          <Route path="/sign-in/*?" component={SignInPage} />
          <Route path="/sign-up/*?" component={SignUpPage} />
          <Route path="/app" component={() => <AppProtectedRoute component={UserPortal} />} />
          <Route path="/checkout/success" component={() => <AppProtectedRoute component={CheckoutSuccess} />} />
          <Route path="/checkout/cancel" component={() => <AppProtectedRoute component={CheckoutCancel} />} />
          
          {/* Catch-all */}
          <Route path="/*">
            <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-background text-center px-4">
              <h1 className="text-4xl font-bold mb-4">404</h1>
              <p className="text-muted-foreground mb-8">Page not found.</p>
              <Link href="/" className="text-primary hover:underline">Return home</Link>
            </div>
          </Route>
        </Switch>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;
