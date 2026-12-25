import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Eye, EyeOff, Loader2, Mail, Lock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError('Please enter your email and password');
      return;
    }

    setLoading(true);

    try {
      await login({
        email: normalizedEmail,
        password
      });

      const user = JSON.parse(
        localStorage.getItem('user') || '{}'
      );

      setPassword('');

      switch (user.role) {
        case 'superadmin':
          navigate('/admin/dashboard', { replace: true });
          break;

        case 'faculty':
          navigate('/faculty/dashboard', { replace: true });
          break;

        case 'coordinator':
          navigate('/coordinator/dashboard', { replace: true });
          break;

        case 'student':
          navigate('/student/dashboard', { replace: true });
          break;

        default:
          navigate('/', { replace: true });
      }

    } catch (err: any) {
      const responseData = err.response?.data;

      if (
        responseData?.code === 'EMAIL_NOT_VERIFIED' &&
        responseData?.userId
      ) {
        setPassword('');

        navigate('/verify-otp', {
          state: {
            userId: responseData.userId,
            email: responseData.email || normalizedEmail
          }
        });

        return;
      }

      switch (responseData?.code) {
        case 'PENDING_APPROVAL':
          setError(
            'Your account is pending admin approval. Please wait until your account is approved.'
          );
          break;

        case 'ACCOUNT_REJECTED':
          setError(
            'Your account has been rejected. Please contact the administrator.'
          );
          break;

        case 'ACCOUNT_LOCKED':
          setError(
            'Your account is temporarily locked due to multiple failed login attempts. Please try again later.'
          );
          break;

        case 'ACCOUNT_INACTIVE':
          setError(
            'Your account has been deactivated. Please contact the administrator.'
          );
          break;

        default:
          setError(
            responseData?.message ||
            'Login failed. Please try again.'
          );
      }

    } finally {
      setLoading(false);
    }
  };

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
            <CardTitle className="text-2xl">
              Sign In
            </CardTitle>

            <CardDescription>
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>

          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>

                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your registered email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    autoComplete="email"
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>

                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10"
                    autoComplete="current-password"
                    disabled={loading}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Forgot Password */}
              <div className="flex justify-end">
                <Link
                  to="/forgot-password"
                  className="text-sm text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={loading}
              >
                {loading && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}

                {loading ? 'Signing In...' : 'Sign In'}
              </Button>
            </form>

            <div className="mt-6 text-center text-sm">
              Don't have an account?{' '}

              <Link
                to="/signup/student"
                className="text-primary hover:underline"
              >
                Sign up as Student
              </Link>

              {' '}or{' '}

              <Link
                to="/signup/faculty"
                className="text-primary hover:underline"
              >
                Faculty
              </Link>
            </div>

          </CardContent>
        </Card>
      </div>
    </div>
  );
}