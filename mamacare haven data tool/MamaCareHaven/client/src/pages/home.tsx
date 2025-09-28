import React, { useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import FacilityForm from "@/components/facility-form";
import AuthModal from "@/components/auth-modal";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Heart, Globe, LogOut } from "lucide-react";

export default function Home() {
  const { user, logout } = useAuth();
  const { currentLanguage, setLanguage, t } = useLanguage();
  const [showAuthModal, setShowAuthModal] = useState(false);

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full space-y-8 text-center">
          <div className="space-y-4">
            <div className="flex justify-center">
              <Heart className="w-16 h-16 text-secondary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground">
              {t("title")}
            </h1>
            <p className="text-muted-foreground">
              Comprehensive field data collection tool for maternal health facilities
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-center space-x-2">
              <Globe className="w-4 h-4 text-muted-foreground" />
              <Select value={currentLanguage} onValueChange={(value: any) => setLanguage(value)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">🇺🇸 EN</SelectItem>
                  <SelectItem value="yo">🇳🇬 YO</SelectItem>
                  <SelectItem value="ig">🇳🇬 IG</SelectItem>
                  <SelectItem value="fr">🇫🇷 FR</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={() => setShowAuthModal(true)}
              className="w-full"
              size="lg"
              data-testid="button-team-access"
            >
              Access Team Portal
            </Button>

            <p className="text-xs text-muted-foreground">
              Sign in with your team credentials to begin field data collection
            </p>
          </div>
        </div>

        <AuthModal
          open={showAuthModal}
          onOpenChange={setShowAuthModal}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Language and Auth Controls */}
      <div className="sticky top-0 z-40 bg-background/80 backdrop-blur-sm border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Globe className="w-4 h-4 text-muted-foreground" />
              <Select value={currentLanguage} onValueChange={(value: any) => setLanguage(value)}>
                <SelectTrigger className="w-32" data-testid="select-language">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">🇺🇸 EN</SelectItem>
                  <SelectItem value="yo">🇳🇬 YO</SelectItem>
                  <SelectItem value="ig">🇳🇬 IG</SelectItem>
                  <SelectItem value="fr">🇫🇷 FR</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground">
                {user.email}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <FacilityForm />
    </div>
  );
}
