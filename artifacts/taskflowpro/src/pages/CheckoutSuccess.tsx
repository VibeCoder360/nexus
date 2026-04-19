import { useEffect } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { getGetMyAccountQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

export default function CheckoutSuccess() {
  const queryClient = useQueryClient();

  useEffect(() => {
    // Invalidate the account query to fetch the new subscription status
    queryClient.invalidateQueries({ queryKey: getGetMyAccountQueryKey() });
  }, [queryClient]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <Card className="w-full max-w-md border-primary/20 shadow-xl shadow-primary/5">
          <CardHeader className="text-center pt-8">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Subscription Confirmed</CardTitle>
            <CardDescription className="text-base mt-2">
              Welcome to the next level of precision task management.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center pb-8 text-muted-foreground">
            <p>Your payment was successful and your account has been upgraded. You now have full access to advanced features and AI agent integration.</p>
          </CardContent>
          <CardFooter className="flex flex-col gap-3 pb-8">
            <Button asChild className="w-full h-12 text-base">
              <Link href="/app">Go to your portal</Link>
            </Button>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}
