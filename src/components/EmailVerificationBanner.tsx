import React from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { Mail, X } from 'lucide-react';

const EmailVerificationBanner: React.FC = () => {
  const { user, isEmailVerified, sendVerificationEmail } = useAuth();

  if (!user || isEmailVerified) {
    return null;
  }

  return (
    <Alert className="bg-yellow-500/10 border-yellow-500/20 text-yellow-100">
      <Mail className="h-4 w-4" />
      <AlertDescription className="flex items-center justify-between">
        <span>
          Please verify your email address. Check your inbox for a verification link.
        </span>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={sendVerificationEmail}
            className="text-yellow-100 border-yellow-300 hover:bg-yellow-500/20"
          >
            Resend Email
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  );
};

export default EmailVerificationBanner;
