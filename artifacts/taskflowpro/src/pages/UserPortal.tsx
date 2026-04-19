import { useGetMyAccount, useCreateBillingPortalSession, useListPlans, useCreateCheckoutSession } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useClerk } from "@clerk/react";
import { Shield, Zap, Lock, HardDrive, LayoutTemplate, Clock } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";

export default function UserPortal() {
  const { user } = useClerk();
  const { data: account, isLoading: isLoadingAccount } = useGetMyAccount({ query: { enabled: !!user } });
  const { data: plans, isLoading: isLoadingPlans } = useListPlans();
  
  const portalMutation = useCreateBillingPortalSession();
  const checkoutMutation = useCreateCheckoutSession();

  const handleManageBilling = async () => {
    try {
      const { url } = await portalMutation.mutateAsync(undefined);
      window.location.href = url;
    } catch (error) {
      console.error("Failed to create billing portal session:", error);
    }
  };

  const handleCheckout = async (priceId: string) => {
    try {
      const { url } = await checkoutMutation.mutateAsync({ data: { priceId } });
      window.location.href = url;
    } catch (error) {
      console.error("Failed to create checkout session:", error);
    }
  };

  const hasActiveSubscription = account?.subscription?.status === "active" || account?.subscription?.status === "trialing";

  return (
    <div className="min-h-screen bg-background">
      <main className="container max-w-screen-xl px-4 py-8 md:py-12 mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome back, {user?.firstName || user?.emailAddresses[0]?.emailAddress}</h1>
          <p className="text-muted-foreground">Manage your workspace and subscription settings.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <LayoutTemplate className="w-5 h-5 text-primary" />
                  Your Projects
                </h2>
              </div>
              
              <Card className="border-dashed bg-muted/30">
                <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                    <Clock className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-2xl font-semibold mb-3">Kanban & Projects coming soon</h3>
                  <p className="text-muted-foreground max-w-md mx-auto mb-6">
                    We're putting the final touches on our precision Kanban boards. The fastest, most secure way to manage your team's workflow is almost here.
                  </p>
                  <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5"><Shield className="w-4 h-4" /> E2E Encryption</span>
                    <span className="flex items-center gap-1.5"><Zap className="w-4 h-4" /> Zero Latency</span>
                  </div>
                </CardContent>
              </Card>
            </section>
          </div>

          <div className="space-y-8">
            <section>
              <h2 className="text-xl font-semibold mb-4">Subscription</h2>
              
              {isLoadingAccount ? (
                <Card>
                  <CardHeader>
                    <Skeleton className="h-6 w-1/2 mb-2" />
                    <Skeleton className="h-4 w-3/4" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-10 w-full" />
                  </CardContent>
                </Card>
              ) : hasActiveSubscription ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      {account.subscription?.productName || "Pro Plan"}
                      <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">Active</span>
                    </CardTitle>
                    <CardDescription>
                      Renews on {account.subscription?.currentPeriodEnd ? format(new Date(account.subscription.currentPeriodEnd * 1000), "MMMM d, yyyy") : "—"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Amount</span>
                      <span className="font-medium">
                        {(account.subscription?.unitAmount || 0) / 100} {account.subscription?.currency?.toUpperCase() || "USD"} / {account.subscription?.interval || "month"}
                      </span>
                    </div>
                  </CardContent>
                  <CardFooter className="flex gap-3">
                    <Button 
                      className="w-full" 
                      variant="outline" 
                      onClick={handleManageBilling}
                      disabled={portalMutation.isPending}
                    >
                      {portalMutation.isPending ? "Loading..." : "Manage Billing"}
                    </Button>
                  </CardFooter>
                </Card>
              ) : (
                <Card className="border-primary/50 bg-primary/5">
                  <CardHeader>
                    <CardTitle>Free Base Version</CardTitle>
                    <CardDescription>Upgrade to unlock AI agents and advanced team features.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm mb-4">You are currently using the limited free version.</p>
                  </CardContent>
                  <CardFooter className="flex flex-col gap-3">
                    <Button asChild className="w-full">
                      <Link href="/#plans">View Plans</Link>
                    </Button>
                  </CardFooter>
                </Card>
              )}
            </section>
            
            {!hasActiveSubscription && !isLoadingPlans && plans && plans.length > 0 && (
              <section>
                <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">Available Upgrades</h3>
                <div className="space-y-4">
                  {plans.filter(p => p.unitAmount > 0).map(plan => (
                    <Card key={plan.priceId} className="overflow-hidden">
                      <div className="p-4 flex items-center justify-between border-b">
                        <div>
                          <div className="font-medium">{plan.name}</div>
                          <div className="text-sm text-muted-foreground">${plan.unitAmount / 100}/{plan.interval}</div>
                        </div>
                        <Button 
                          size="sm" 
                          onClick={() => handleCheckout(plan.priceId)}
                          disabled={checkoutMutation.isPending}
                        >
                          Upgrade
                        </Button>
                      </div>
                      <div className="px-4 py-3 bg-muted/30 text-xs text-muted-foreground">
                        {plan.agent ? `Includes ${plan.agent} agent` : "Advanced features"}
                      </div>
                    </Card>
                  ))}
                </div>
              </section>
            )}
            
            <section>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <HardDrive className="w-4 h-4 text-muted-foreground" />
                    Data & Privacy
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground space-y-2">
                  <p className="flex items-center gap-2"><Lock className="w-3.5 h-3.5" /> All tasks are encrypted at rest.</p>
                  <p className="flex items-center gap-2"><Shield className="w-3.5 h-3.5" /> AI models do not train on your data.</p>
                </CardContent>
              </Card>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
