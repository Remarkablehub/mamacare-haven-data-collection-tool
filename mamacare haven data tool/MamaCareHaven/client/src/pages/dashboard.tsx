import React from "react";
import { useAuth } from "@/contexts/auth-context";
import AdminDashboard from "@/components/admin-dashboard";
import AuthModal from "@/components/auth-modal";
import { useState } from "react";

export default function Dashboard() {
  const { user } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(!user);

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <AuthModal
          open={showAuthModal}
          onOpenChange={setShowAuthModal}
        />
      </div>
    );
  }

  return <AdminDashboard />;
}
