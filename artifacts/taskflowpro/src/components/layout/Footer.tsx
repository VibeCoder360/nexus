import { Link } from "wouter";

export function Footer() {
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
  
  return (
    <footer className="border-t bg-card text-card-foreground">
      <div className="container max-w-screen-2xl px-4 md:px-8 mx-auto py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <img src={`${basePath}/logo.svg`} alt="TaskFlowPro Logo" className="h-6 w-6 grayscale opacity-80" />
              <span className="font-bold tracking-tight">TaskFlowPro</span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs">
              Precision task and project management for serious teams. Secure, encrypted, and AI-enabled.
            </p>
          </div>
          
          <div>
            <h3 className="font-medium mb-4">Product</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/#features" className="hover:text-foreground transition-colors">Features</Link></li>
              <li><Link href="/#security" className="hover:text-foreground transition-colors">Security</Link></li>
              <li><Link href="/#plans" className="hover:text-foreground transition-colors">Pricing</Link></li>
              <li><Link href="/#agents" className="hover:text-foreground transition-colors">AI Agents</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-medium mb-4">Company</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><span className="hover:text-foreground transition-colors cursor-pointer">About Us</span></li>
              <li><span className="hover:text-foreground transition-colors cursor-pointer">Careers</span></li>
              <li><span className="hover:text-foreground transition-colors cursor-pointer">Blog</span></li>
              <li><span className="hover:text-foreground transition-colors cursor-pointer">Contact</span></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-medium mb-4">Legal</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><span className="hover:text-foreground transition-colors cursor-pointer">Privacy Policy</span></li>
              <li><span className="hover:text-foreground transition-colors cursor-pointer">Terms of Service</span></li>
              <li><span className="hover:text-foreground transition-colors cursor-pointer">Security Overview</span></li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t flex flex-col md:flex-row items-center justify-between text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} TaskFlowPro Inc. All rights reserved.</p>
          <div className="flex items-center gap-4 mt-4 md:mt-0">
            <span className="cursor-pointer hover:text-foreground transition-colors">X (Twitter)</span>
            <span className="cursor-pointer hover:text-foreground transition-colors">GitHub</span>
            <span className="cursor-pointer hover:text-foreground transition-colors">LinkedIn</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
