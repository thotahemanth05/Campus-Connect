import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Mail, ArrowLeft, RefreshCw } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function VerifyOTP() {
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyOTP, resendOTP } = useAuth();

  const { userId, email, otpSent } = location.state || {};

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState(
    otpSent === false
      ? 'Your account was created, but the OTP could not be delivered. Please request a new OTP.'
      : ''
  );
  const [success, setSuccess] = useState('');
  const [countdown, setCountdown] = useState(60);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!userId) {
      navigate('/login', { replace: true });
    }
  }, [userId, navigate]);

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = setTimeout(() => {
      setCountdown(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;

    setError('');

    setOtp(prev => {
      const newOtp = [...prev];
      newOtp[index] = value;
      return newOtp;
    });

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();

    const pastedCode = e.clipboardData
      .getData('text')
      .replace(/\D/g, '');

    if (pastedCode.length !== 6) {
      setError('Please paste a valid 6-digit OTP');
      return;
    }

    setOtp(pastedCode.split(''));
    setError('');
    inputRefs.current[5]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loading || resending || !userId) return;

    setError('');
    setSuccess('');

    const otpString = otp.join('');

    if (!/^\d{6}$/.test(otpString)) {
      setError('Please enter all 6 digits');
      return;
    }

    setLoading(true);

    try {
      await verifyOTP(userId, otpString);

      setOtp(['', '', '', '', '', '']);
      setSuccess(
        'Email verified successfully! Admin approval may be required before you can log in.'
      );

    } catch (err: any) {
      const responseData = err.response?.data;

      let message =
        responseData?.message ||
        'Invalid OTP. Please try again.';

      if (typeof responseData?.remainingAttempts === 'number') {
        message += ` Remaining attempts: ${responseData.remainingAttempts}.`;
      }

      setError(message);

    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || resending || loading || !userId) return;

    setError('');
    setResending(true);

    try {
      await resendOTP(userId);

      setCountdown(60);
      setOtp(['', '', '', '', '', '']);
      setSuccess('A new OTP has been sent to your email.');

    } catch (err: any) {
      const responseData = err.response?.data;

      if (responseData?.code === 'OTP_COOLDOWN') {
        const retryAfter = Number(responseData.retryAfter);

        setCountdown(
          Number.isFinite(retryAfter) && retryAfter > 0
            ? Math.ceil(retryAfter)
            : 60
        );
      }

      if (responseData?.code === 'OTP_DELIVERY_FAILED') {
        setCountdown(60);
      }

      setError(
        responseData?.message ||
        'Failed to resend OTP. Please try again.'
      );

    } finally {
      setResending(false);
    }
  };

  if (!userId) {
    return null;
  }

  const isVerified = success.startsWith('Email verified successfully');

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/50 px-4">
      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-2xl font-bold"
          >
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground text-lg">
                CC
              </span>
            </div>
            CAMPUS-CONNECT
          </Link>
        </div>

        <Card>
          <CardHeader className="space-y-1">
            <div className="flex items-center">
              <Button variant="ghost" size="sm" className="mr-2" asChild>
                <Link to="/login">
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </Button>

              <CardTitle className="text-2xl">
                Verify Email
              </CardTitle>
            </div>

            <CardDescription>
              {isVerified
                ? 'Your email verification is complete'
                : `Enter the 6-digit verification code for ${email || 'your registered email'}`}
            </CardDescription>
          </CardHeader>

          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="mb-4 border-green-500">
                <AlertDescription className="text-green-600">
                  {success}
                </AlertDescription>
              </Alert>
            )}

            <div className="flex items-center justify-center mb-6">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Mail className="h-8 w-8 text-primary" />
              </div>
            </div>

            {isVerified ? (
              <Button asChild className="w-full">
                <Link to="/login">Continue to Login</Link>
              </Button>
            ) : (
              <>
                <form onSubmit={handleSubmit} className="space-y-6">

                  <div className="flex justify-center gap-2">
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => {
                          inputRefs.current[index] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        autoComplete={index === 0 ? 'one-time-code' : 'off'}
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        onPaste={handlePaste}
                        onFocus={(e) => e.target.select()}
                        aria-label={`OTP digit ${index + 1}`}
                        className="w-10 sm:w-12 h-14 text-center text-2xl font-bold border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                        disabled={loading || resending}
                        required
                      />
                    ))}
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={
                      loading ||
                      resending ||
                      otp.some(digit => digit === '')
                    }
                  >
                    {loading && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}

                    {loading ? 'Verifying Email...' : 'Verify Email'}
                  </Button>
                </form>

                <div className="mt-6 text-center">
                  <p className="text-sm text-muted-foreground mb-2">
                    Didn't receive the code?
                  </p>

                  {countdown > 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Resend in {countdown} seconds
                    </p>
                  ) : (
                    <Button
                      type="button"
                      variant="link"
                      onClick={handleResend}
                      disabled={resending || loading}
                      className="text-sm"
                    >
                      {resending && (
                        <RefreshCw className="mr-2 h-3 w-3 animate-spin" />
                      )}

                      {resending ? 'Sending OTP...' : 'Resend OTP'}
                    </Button>
                  )}
                </div>

                <div className="mt-4 p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground text-center">
                    <strong>Note:</strong> The OTP is valid for 5 minutes.
                    Please check your email inbox and spam folder.
                    Do not share your OTP with anyone.
                  </p>
                </div>
              </>
            )}

          </CardContent>
        </Card>
      </div>
    </div>
  );
}