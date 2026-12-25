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
import { Loader2, User, Mail, Lock, Hash } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const departments = [
  'CSE', 'ECE', 'EEE', 'MECH', 'CIVIL',
  'IT', 'AIDS', 'CSBS', 'OTHER'
];

export default function StudentSignup() {
  const navigate = useNavigate();
  const { signupStudent } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    rollNo: '',
    department: '',
    section: '',
    yearOfAdmission: new Date().getFullYear(),
    currentYear: 1
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: name === 'yearOfAdmission'
        ? Number(value)
        : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loading) return;

    setError('');

    const normalizedName = formData.name.trim();
    const normalizedEmail = formData.email.trim().toLowerCase();
    const normalizedRollNo = formData.rollNo.trim();
    const normalizedSection = formData.section.trim();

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

    const rollNoRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{10}$/;

    if (!rollNoRegex.test(normalizedRollNo)) {
      setError('Roll number must contain exactly 10 alphanumeric characters, including letters and numbers');
      return;
    }

    if (!departments.includes(formData.department)) {
      setError('Please select your department');
      return;
    }

    if (!normalizedSection || normalizedSection.length > 5) {
      setError('Please enter a valid section');
      return;
    }

    if (
      !Number.isInteger(formData.yearOfAdmission) ||
      formData.yearOfAdmission < 2000 ||
      formData.yearOfAdmission > 2030
    ) {
      setError('Please enter a valid year of admission');
      return;
    }

    if (![1, 2, 3, 4].includes(formData.currentYear)) {
      setError('Please select your current academic year');
      return;
    }

    setLoading(true);

    try {
      const result = await signupStudent({
        name: normalizedName,
        email: normalizedEmail,
        password: formData.password,
        rollNo: normalizedRollNo,
        department: formData.department,
        section: normalizedSection,
        yearOfAdmission: formData.yearOfAdmission,
        currentYear: formData.currentYear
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
              Create Student Account
            </CardTitle>

            <CardDescription>
              Join your campus community and discover amazing events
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
                    placeholder="Enter your full name"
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

              {/* Roll Number */}
              <div className="space-y-2">
                <Label htmlFor="rollNo">
                  Roll Number (10 characters)
                </Label>

                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                  <Input
                    id="rollNo"
                    name="rollNo"
                    placeholder="e.g., 20BD1A0001"
                    value={formData.rollNo}
                    onChange={handleChange}
                    className="pl-10"
                    minLength={10}
                    maxLength={10}
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              {/* Department and Section */}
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
                  <Label htmlFor="section">Section</Label>

                  <Input
                    id="section"
                    name="section"
                    placeholder="e.g., A"
                    value={formData.section}
                    onChange={handleChange}
                    maxLength={5}
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              {/* Academic Details */}
              <div className="grid grid-cols-2 gap-4">

                <div className="space-y-2">
                  <Label htmlFor="yearOfAdmission">
                    Year of Admission
                  </Label>

                  <Input
                    id="yearOfAdmission"
                    name="yearOfAdmission"
                    type="number"
                    value={formData.yearOfAdmission}
                    onChange={handleChange}
                    min={2000}
                    max={2030}
                    disabled={loading}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currentYear">
                    Current Year
                  </Label>

                  <Select
                    value={formData.currentYear.toString()}
                    onValueChange={(value) =>
                      setFormData(prev => ({
                        ...prev,
                        currentYear: Number(value)
                      }))
                    }
                    disabled={loading}
                  >
                    <SelectTrigger id="currentYear">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>

                    <SelectContent>
                      {[1, 2, 3, 4].map((year) => (
                        <SelectItem
                          key={year}
                          value={year.toString()}
                        >
                          Year {year}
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