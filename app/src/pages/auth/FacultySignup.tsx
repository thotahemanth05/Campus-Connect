import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2, User, Mail, Lock, Briefcase } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const departments = [
  'CSE', 'ECE', 'EEE', 'MECH', 'CIVIL',
  'IT', 'AIDS', 'CSBS', 'OTHER'
];

const designations = [
  'Assistant Professor',
  'Associate Professor',
  'HOD',
  'Director',
  'Principal',
  'Lecturer'
];

export default function FacultySignup() {
  const navigate = useNavigate();
  const { signupFaculty } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    facultyId: '',
    department: '',
    designation: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loading) return;

    setError('');

    const normalizedName = formData.name.trim();
    const normalizedEmail = formData.email.trim().toLowerCase();
    const normalizedFacultyId = formData.facultyId.trim();

    if (normalizedName.length < 3 || normalizedName.length > 50) {
      setError('Full name must contain between 3 and 50 characters');
      return;
    }

    if (!normalizedEmail.endsWith('@mlritm.ac.in')) {
      setError('Please use your college email (@mlritm.ac.in)');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (new TextEncoder().encode(formData.password).length > 72) {
      setError('Password is too long');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (
      normalizedFacultyId.length < 4 ||
      normalizedFacultyId.length > 20
    ) {
      setError('Faculty ID must contain between 4 and 20 characters');
      return;
    }

    if (!departments.includes(formData.department)) {
      setError('Please select your department');
      return;
    }

    if (!designations.includes(formData.designation)) {
      setError('Please select your designation');
      return;
    }

    setLoading(true);

    try {
      const result = await signupFaculty({
        name: normalizedName,
        email: normalizedEmail,
        password: formData.password,
        facultyId: normalizedFacultyId,
        department: formData.department,
        designation: formData.designation
      });

      setFormData(prev => ({
        ...prev,
        password: '',
        confirmPassword: ''
      }));

      navigate('/verify-otp', {
        replace: true,
        state: {
          userId: result.userId,
          email: result.email,
          otpSent: result.otpSent
        }
      });

    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Signup failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/50 px-4 py-8">
      <div className="w-full max-w-lg">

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
              Create Faculty Account
            </CardTitle>

            <CardDescription>
              Register as a faculty member to manage club events
            </CardDescription>
          </CardHeader>

          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Full Name */}
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>

                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                  <Input
                    id="name"
                    name="name"
                    placeholder="Dr. John Doe"
                    value={formData.name}
                    onChange={handleChange}
                    className="pl-10"
                    autoComplete="name"
                    minLength={3}
                    maxLength={50}
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              {/* College Email */}
              <div className="space-y-2">
                <Label htmlFor="email">College Email</Label>

                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="your@mlritm.ac.in"
                    value={formData.email}
                    onChange={handleChange}
                    className="pl-10"
                    autoComplete="email"
                    maxLength={100}
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              {/* Password and Confirm Password */}
              <div className="grid grid-cols-2 gap-4">

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>

                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter password"
                      value={formData.password}
                      onChange={handleChange}
                      className="pl-10"
                      autoComplete="new-password"
                      minLength={6}
                      disabled={loading}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">
                    Confirm Password
                  </Label>

                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Confirm password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="showPassword"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                  className="mr-2"
                />

                <Label
                  htmlFor="showPassword"
                  className="text-sm font-normal"
                >
                  Show password
                </Label>
              </div>

              {/* Faculty ID */}
              <div className="space-y-2">
                <Label htmlFor="facultyId">Faculty ID</Label>

                <div className="relative">
                  <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                  <Input
                    id="facultyId"
                    name="facultyId"
                    placeholder="e.g., FAC001"
                    value={formData.facultyId}
                    onChange={handleChange}
                    className="pl-10"
                    minLength={4}
                    maxLength={20}
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              {/* Department and Designation */}
              <div className="grid grid-cols-2 gap-4">

                <div className="space-y-2">
                  <Label htmlFor="department">Department</Label>

                  <Select
                    value={formData.department}
                    onValueChange={(value) =>
                      setFormData(prev => ({
                        ...prev,
                        department: value
                      }))
                    }
                    disabled={loading}
                  >
                    <SelectTrigger id="department">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>

                    <SelectContent>
                      {departments.map((dept) => (
                        <SelectItem key={dept} value={dept}>
                          {dept}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="designation">Designation</Label>

                  <Select
                    value={formData.designation}
                    onValueChange={(value) =>
                      setFormData(prev => ({
                        ...prev,
                        designation: value
                      }))
                    }
                    disabled={loading}
                  >
                    <SelectTrigger id="designation">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>

                    <SelectContent>
                      {designations.map((desig) => (
                        <SelectItem key={desig} value={desig}>
                          {desig}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={loading}
              >
                {loading && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}

                {loading ? 'Creating Account...' : 'Create Account'}
              </Button>
            </form>

            <div className="mt-6 text-center text-sm">
              Already have an account?{' '}

              <Link
                to="/login"
                className="text-primary hover:underline"
              >
                Sign in
              </Link>
            </div>

          </CardContent>
        </Card>
      </div>
    </div>
  );
}