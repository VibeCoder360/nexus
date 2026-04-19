import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { XCircle } from "lucide-react";

export default function CheckoutCancel() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center pt-8">
          <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <XCircle className="w-8 h-8 text-muted-foreground" />
          </div>
          <CardTitle className="text-2xl">Checkout Cancelled</CardTitle>
          <CardDescription className="text-base mt-2">
            No charges were made to your account.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center pb-8 text-muted-foreground">
          <p>You can always upgrade later from your portal or the pricing page when you're ready to unlock advanced features.</p>
        </CardContent>
        <CardFooter className="flex flex-col gap-3 pb-8">
          <Button asChild variant="default" className="w-full">
            <Link href="/app">Go to your portal</Link>
          </Button>
          <Button asChild variant="ghost" className="w-full">
            <Link href="/">Return to home</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
