import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import AuthDialog from "./AuthDialog";

interface NavbarProps {
  isLanding?: boolean;
}

export default function Navbar({ isLanding = true }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const { user, logout } = useAuth();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">SF</span>
            </div>
            <span className="text-xl font-bold">SkillForge</span>
          </Link>
          
          {isLanding && (
            <>
              <div className="hidden md:flex items-center gap-8">
                <a href="#features" className="text-sm font-medium hover:text-primary transition-colors">
                  Features
                </a>
                <a href="#how-it-works" className="text-sm font-medium hover:text-primary transition-colors">
                  How It Works
                </a>
                <a href="#pricing" className="text-sm font-medium hover:text-primary transition-colors">
                  Pricing
                </a>
              </div>
              
              <div className="hidden md:flex items-center gap-4">
                {user ? (
                  <>
                    <Link href="/dashboard">
                      <Button variant="ghost" data-testid="button-dashboard">
                        Dashboard
                      </Button>
                    </Link>
                    <Button variant="ghost" onClick={logout} data-testid="button-logout">
                      Log Out
                    </Button>
                  </>
                ) : (
                  <>
                    <Button 
                      variant="ghost" 
                      onClick={() => {
                        setAuthMode("login");
                        setAuthDialogOpen(true);
                      }}
                      data-testid="button-login"
                    >
                      Log In
                    </Button>
                    <Button 
                      onClick={() => {
                        setAuthMode("signup");
                        setAuthDialogOpen(true);
                      }}
                      data-testid="button-signup"
                    >
                      Sign Up
                    </Button>
                  </>
                )}
              </div>
              
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                data-testid="button-mobile-menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
            </>
          )}
        </div>
      </div>
      
      {isLanding && mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background">
          <div className="px-4 py-4 space-y-3">
            <a href="#features" className="block py-2 text-sm font-medium">Features</a>
            <a href="#how-it-works" className="block py-2 text-sm font-medium">How It Works</a>
            <a href="#pricing" className="block py-2 text-sm font-medium">Pricing</a>
            <div className="pt-4 space-y-2">
              {user ? (
                <>
                  <Link href="/dashboard">
                    <Button variant="ghost" className="w-full" data-testid="button-dashboard-mobile">
                      Dashboard
                    </Button>
                  </Link>
                  <Button variant="ghost" onClick={logout} className="w-full" data-testid="button-logout-mobile">
                    Log Out
                  </Button>
                </>
              ) : (
                <>
                  <Button 
                    variant="ghost" 
                    className="w-full" 
                    onClick={() => {
                      setAuthMode("login");
                      setAuthDialogOpen(true);
                      setMobileMenuOpen(false);
                    }}
                    data-testid="button-login-mobile"
                  >
                    Log In
                  </Button>
                  <Button 
                    className="w-full" 
                    onClick={() => {
                      setAuthMode("signup");
                      setAuthDialogOpen(true);
                      setMobileMenuOpen(false);
                    }}
                    data-testid="button-signup-mobile"
                  >
                    Sign Up
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      
      <AuthDialog
        open={authDialogOpen}
        onOpenChange={setAuthDialogOpen}
        mode={authMode}
        onModeChange={setAuthMode}
      />
    </nav>
  );
}
