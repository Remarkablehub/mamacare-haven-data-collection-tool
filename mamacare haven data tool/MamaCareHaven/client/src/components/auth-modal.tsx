import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { useToast } from "@/hooks/use-toast";
import { Heart, Mail, Lock } from "lucide-react";

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AuthModal({ open, onOpenChange }: AuthModalProps) {
  const { login, register } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: ""
  });

  // Form validation
  const isFormValid = () => {
    const emailValid = formData.email.trim() !== "" && formData.email.includes("@");
    const passwordValid = formData.password.trim() !== "" && formData.password.length >= 6;
    
    if (isSignUp) {
      const confirmPasswordValid = formData.confirmPassword.trim() !== "";
      const passwordsMatch = formData.password === formData.confirmPassword;
      return emailValid && passwordValid && confirmPasswordValid && passwordsMatch;
    }
    
    return emailValid && passwordValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (isSignUp) {
        if (formData.password !== formData.confirmPassword) {
          toast({
            title: "Error",
            description: "Passwords do not match",
            variant: "destructive",
          });
          return;
        }
        await register(formData.email, formData.password);
        toast({
          title: "Success",
          description: "Account created successfully!",
        });
      } else {
        await login(formData.email, formData.password);
        toast({
          title: "Success", 
          description: "Logged in successfully!",
        });
      }
      
      onOpenChange(false);
      setFormData({ email: "", password: "", confirmPassword: "" });
      
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Authentication failed",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    setFormData({ email: "", password: "", confirmPassword: "" });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-center">
            <Heart className="w-6 h-6 mr-2 text-secondary" />
            {isSignUp ? "Join MamaCare Team" : "Team Authentication"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="flex items-center">
              <Mail className="w-4 h-4 mr-2" />
              Email
            </Label>
            <Input
              id="email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="your.email@organization.com"
              data-testid="input-auth-email"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="flex items-center">
              <Lock className="w-4 h-4 mr-2" />
              Password
            </Label>
            <Input
              id="password"
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="••••••••"
              data-testid="input-auth-password"
            />
          </div>

          {isSignUp && (
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">
                Confirm Password
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                required
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                placeholder="••••••••"
                data-testid="input-auth-confirm-password"
              />
            </div>
          )}

          <div className="flex space-x-2">
            <Button
              type="submit"
              className="flex-1"
              disabled={isLoading || !isFormValid()}
              data-testid={isSignUp ? "button-sign-up" : "button-sign-in"}
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                isSignUp ? "Sign Up" : "Sign In"
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={toggleMode}
              disabled={isLoading}
              data-testid="button-toggle-auth-mode"
            >
              {isSignUp ? "Sign In" : "Sign Up"}
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            Secure team authentication for field data collection
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
