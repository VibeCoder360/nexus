import { Link } from "wouter";
import { useListPlans, useCreateCheckoutSession } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Check, Shield, Zap, Lock, Cpu, CpuIcon, Sparkles, Server } from "lucide-react";
import heroMockup from "@/assets/hero-mockup.png";
import agentWorkspace from "@/assets/agent-workspace.png";

export default function LandingPage() {
  const { data: plans, isLoading: isLoadingPlans } = useListPlans();
  const checkoutMutation = useCreateCheckoutSession();

  const handleCheckout = async (priceId: string) => {
    try {
      const { url } = await checkoutMutation.mutateAsync({ data: { priceId } });
      window.location.href = url;
    } catch (error) {
      console.error("Failed to create checkout session:", error);
    }
  };

  const scrollToPlans = (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById("plans")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-24 pb-16 md:pt-32 md:pb-24 lg:pt-40 lg:pb-32">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background z-0 pointer-events-none"></div>
        <div className="container relative z-10 px-4 md:px-8 mx-auto max-w-screen-xl">
          <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm font-medium text-primary mb-8"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              <span>Next-generation task management</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6"
            >
              Precision tooling for <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/60">serious teams.</span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl"
            >
              Secure, enterprise-ready project management. Private Kanban boards powered by customizable AI agents that adapt to your exact workflow.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
            >
              <Button asChild size="lg" className="w-full sm:w-auto h-12 px-8 text-base">
                <Link href="/sign-up">Get Started Free</Link>
              </Button>
              <Button variant="outline" size="lg" className="w-full sm:w-auto h-12 px-8 text-base" onClick={scrollToPlans}>
                View Plans
              </Button>
              <Button asChild variant="ghost" size="lg" className="w-full sm:w-auto h-12 px-8 text-base hidden md:inline-flex">
                <Link href="/sign-in">Log In</Link>
              </Button>
            </motion.div>
          </div>
          
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-16 md:mt-24 relative rounded-xl overflow-hidden border border-border shadow-2xl shadow-primary/5 mx-auto max-w-5xl"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-background/20 to-transparent z-10 pointer-events-none"></div>
            <img 
              src={heroMockup} 
              alt="TaskFlowPro Kanban Board Interface" 
              className="w-full h-auto object-cover"
            />
          </motion.div>
        </div>
      </section>

      {/* Feature Grid */}
      <section id="features" className="py-24 bg-muted/30">
        <div className="container px-4 md:px-8 mx-auto max-w-screen-xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Engineered for execution.</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Everything you need to orchestrate complex projects without the clutter.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="bg-background/50 border-border/50 backdrop-blur">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <LayoutTemplate className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Tactical Kanban</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                Ultra-responsive boards designed for speed. Keyboard shortcuts, drag-and-drop, and custom swimlanes. Zero latency.
              </CardContent>
            </Card>
            
            <Card className="bg-background/50 border-border/50 backdrop-blur">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Lock className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Absolute Privacy</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                End-to-end encryption for all project data. Your intellectual property remains yours. We never train on your data.
              </CardContent>
            </Card>
            
            <Card className="bg-background/50 border-border/50 backdrop-blur">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <CpuIcon className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Autonomous Agents</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                Hire virtual team members. Our openclaw and Hermes agents handle triage, estimation, and dependency mapping automatically.
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Agents Section */}
      <section id="agents" className="py-24 border-t border-border">
        <div className="container px-4 md:px-8 mx-auto max-w-screen-xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Scale your team with embedded intelligence.</h2>
              <p className="text-lg text-muted-foreground mb-8">
                TaskFlowPro isn't just a tracking tool—it's an active participant in your workflow. Deploy specialized AI agents to automate the operational overhead.
              </p>
              
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="mt-1 flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Server className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Model Agnostic</h3>
                    <p className="text-muted-foreground">Bring your own keys or use our secure infrastructure. Support for Claude, GPT-4, and open-source models.</p>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <div className="mt-1 flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Zap className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Hermes Protocol</h3>
                    <p className="text-muted-foreground">Lightning-fast ticket triage and automated PR-to-ticket linking. Keeps your board perfectly synced with your repo.</p>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <div className="mt-1 flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Cpu className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Openclaw Architecture</h3>
                    <p className="text-muted-foreground">Deep analytical agent for complex estimation, risk assessment, and resource allocation mapping.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="relative rounded-xl overflow-hidden border border-border shadow-2xl">
              <img 
                src={agentWorkspace} 
                alt="AI Agent Configuration Workspace" 
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="plans" className="py-24 bg-muted/30 border-y border-border">
        <div className="container px-4 md:px-8 mx-auto max-w-screen-xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Transparent, scalable pricing.</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Start for free, upgrade when you need advanced intelligence.
            </p>
          </div>
          
          {isLoadingPlans ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="flex flex-col h-full">
                  <CardHeader>
                    <Skeleton className="h-8 w-1/2 mb-2" />
                    <Skeleton className="h-4 w-full" />
                  </CardHeader>
                  <CardContent className="flex-1">
                    <Skeleton className="h-12 w-3/4 mb-6" />
                    <div className="space-y-3">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-5/6" />
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Skeleton className="h-10 w-full" />
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : plans && plans.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {/* Free Plan Static Card */}
              <Card className="flex flex-col h-full border-border/50 relative overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-2xl">Base</CardTitle>
                  <CardDescription>For individuals and small teams starting out.</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="mb-6">
                    <span className="text-4xl font-bold">$0</span>
                    <span className="text-muted-foreground">/forever</span>
                  </div>
                  <ul className="space-y-3 text-sm">
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-primary shrink-0" />
                      <span>Unlimited personal tasks</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-primary shrink-0" />
                      <span>Up to 3 active projects</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-primary shrink-0" />
                      <span>Basic Kanban boards</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-primary shrink-0" />
                      <span>Standard encryption</span>
                    </li>
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/sign-up">Get Started Free</Link>
                  </Button>
                </CardFooter>
              </Card>

              {/* Dynamic Paid Plans */}
              {plans.filter(p => p.unitAmount > 0).map((plan) => (
                <Card key={plan.priceId} className={`flex flex-col h-full relative overflow-hidden ${plan.highlight ? 'border-primary shadow-xl shadow-primary/10' : 'border-border/50'}`}>
                  {plan.highlight && (
                    <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-bl-lg">
                      RECOMMENDED
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle className="text-2xl">{plan.name}</CardTitle>
                    <CardDescription>{plan.description || "For growing teams needing advanced workflows."}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <div className="mb-6">
                      <span className="text-4xl font-bold">${plan.unitAmount / 100}</span>
                      <span className="text-muted-foreground">/{plan.interval}</span>
                    </div>
                    <ul className="space-y-3 text-sm">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <Check className="w-5 h-5 text-primary shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                      {plan.agent && (
                        <li className="flex items-start gap-3 pt-2">
                          <Cpu className="w-5 h-5 text-primary shrink-0" />
                          <span className="font-medium text-foreground">Includes {plan.agent} agent</span>
                        </li>
                      )}
                    </ul>
                  </CardContent>
                  <CardFooter>
                    <Button 
                      className="w-full" 
                      variant={plan.highlight ? "default" : "outline"}
                      onClick={() => handleCheckout(plan.priceId)}
                      disabled={checkoutMutation.isPending}
                    >
                      {checkoutMutation.isPending ? "Processing..." : "Subscribe"}
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="max-w-md mx-auto text-center py-12">
              <CardContent>
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Plans coming soon</h3>
                <p className="text-muted-foreground mb-6">We're currently finalizing our subscription tiers. Check back shortly.</p>
                <Button asChild>
                  <Link href="/sign-up">Create Free Account</Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      {/* Security & FAQ */}
      <section id="security" className="py-24">
        <div className="container px-4 md:px-8 mx-auto max-w-screen-md">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Frequently Asked Questions</h2>
          </div>
          
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger className="text-left text-lg font-medium">How secure is my data?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-base">
                Security is our foundational principle. All data is encrypted at rest using AES-256 and in transit via TLS 1.3. We implement strict logical separation between tenants and conduct regular third-party security audits.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger className="text-left text-lg font-medium">Do the AI agents train on my proprietary code or tasks?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-base">
                Absolutely not. We have strict zero-retention agreements with our model providers. Your workspace context is passed dynamically at inference time and immediately discarded. Your data is never used for model training.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
              <AccordionTrigger className="text-left text-lg font-medium">Can I switch agents or models?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-base">
                Yes. Pro and Enterprise tier subscribers can toggle between our proprietary openclaw and Hermes agents, or map API requests to custom models (Claude 3.5 Sonnet, GPT-4o, etc.) using their own API keys via our developer dashboard.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-4">
              <AccordionTrigger className="text-left text-lg font-medium">What happens if I cancel my subscription?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-base">
                You will retain access to your workspace on the free Base tier. You will lose access to AI agent integrations and advanced reporting, but your core data, boards, and history remain intact and fully accessible.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>
    </main>
  );
}

// Import LayoutTemplate to fix the missing import error
import { LayoutTemplate } from "lucide-react";
