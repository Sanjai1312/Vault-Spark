import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mail, RefreshCw, ArrowLeft } from 'lucide-react';

interface EmailVerificationGuardProps {
  children: React.ReactNode;
}

const EmailVerificationGuard: React.FC<EmailVerificationGuardProps> = ({ children }) => {
  const { user, isEmailVerified, sendVerificationEmail } = useAuth();
  const navigate = useNavigate();

  // If no user, redirect to auth
  if (!user) {
    navigate('/auth');
    return null;
  }

  // If email is verified, render children (dashboard)
  if (isEmailVerified) {
    return <>{children}</>;
  }

  // If user exists but email not verified, show verification screen
  const handleResendEmail = async () => {
    await sendVerificationEmail();
  };

  const handleSignOut = () => {
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-gradient-card backdrop-blur-sm border-white/10">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 p-3 bg-yellow-500/20 rounded-full w-fit">
            <Mail className="h-8 w-8 text-yellow-400" />
          </div>
          <CardTitle className="text-2xl text-white">Email Verification Required</CardTitle>
          <CardDescription className="text-gray-400">
            Please verify your email address to access the dashboard
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center text-gray-300 text-sm">
            <p>We've sent a verification link to:</p>
            <p className="font-semibold text-white mt-1">{user.email}</p>
            <p className="mt-3">Please check your email and click the verification link to continue.</p>
            <p className="mt-2 text-yellow-300">Didn't receive the email? Check your spam folder.</p>
          </div>
          
          <div className="space-y-3">
            <Button 
              onClick={handleResendEmail}
              className="w-full bg-gradient-defi hover:opacity-90 text-white"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Resend Verification Email
            </Button>
            
            <Button 
              onClick={handleSignOut}
              variant="outline"
              className="w-full border-white/20 text-white hover:bg-white/10"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
          
          <div className="text-center text-xs text-gray-500">
            <p>You must verify your email to access all dashboard features.</p>
            <p className="mt-1">This helps us keep your account secure.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmailVerificationGuard;
