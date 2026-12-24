import { isAxiosError } from 'axios';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { coordinatorAPI } from '../../services/api';
import {
  Search,
  CheckCircle,
  XCircle,
  Loader2,
  Ticket,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
interface VerificationResult {
  valid: boolean;
  alreadyAttended?: boolean;
  attendanceMarked?: boolean;
  error?: boolean;
  message?: string;
  registration?: {
    id?: string;
    ticketId?: string;
    status?: string;
    attended?: boolean;
    attendedAt?: string;
    attendee?: {
      name?: string;
      rollNo?: string;
      department?: string;
    };
    event?: {
      title?: string;
      venue?: string;
    };
  };
}
export default function VerifyTicket() {
  const [ticketId, setTicketId] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] =
  useState<VerificationResult | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!ticketId.trim()) return;

    setVerifying(true);
    setResult(null);

    try {
      const response = await coordinatorAPI.verifyTicket(
        ticketId.trim()
      );

      const data = response.data;
      setResult(data);

      if (data.alreadyAttended) {
        toast.warning('Attendance already marked');
      } else if (data.attendanceMarked) {
        toast.success('Attendance marked successfully');
      } else if (data.valid) {
        toast.info(data.message || 'Valid ticket');
      } else {
        toast.error(data.message || 'Invalid ticket');
      }
} catch (error: unknown) {
  console.error('Error verifying ticket:', error);

  const data = isAxiosError<Partial<VerificationResult>>(error)
    ? error.response?.data
    : undefined;

  const message = data?.message || 'Failed to verify ticket';

  setResult({
    ...data,
    valid: data?.valid === true,
    attendanceMarked: false,
    error: true,
    message
  });

  toast.error(message);
} finally {
  setVerifying(false);
}
  };

  const isWarning =
    result?.alreadyAttended ||
    (result?.valid && !result?.attendanceMarked);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">
          Verify Ticket
        </h1>
        <p className="text-muted-foreground">
          Verify student tickets and automatically mark attendance
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <form
            onSubmit={handleVerify}
            className="space-y-4"
          >
            <div className="relative">
              <Ticket className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />

              <Input
                placeholder="Enter ticket ID (e.g., TCK-ABC123-XYZ)"
                value={ticketId}
                onChange={(e) => {
                  setTicketId(e.target.value);
                  setResult(null);
                }}
                className="pl-12 text-lg"
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={verifying || !ticketId.trim()}
            >
              {verifying ? (
                <Loader2 className="h-5 w-5 animate-spin mr-2" />
              ) : (
                <Search className="h-5 w-5 mr-2" />
              )}

              {verifying
                ? 'Verifying...'
                : 'Verify & Mark Attendance'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && (
        <Card
          className={
            isWarning
              ? 'border-yellow-500'
              : result.valid && !result.error
                ? 'border-green-500'
                : 'border-red-500'
          }
        >
          <CardContent className="p-6 space-y-4">

            {result.alreadyAttended ? (
              <div className="flex items-center gap-2 text-yellow-600">
                <AlertCircle className="h-8 w-8" />
                <span className="text-xl font-semibold">
                  Already Attended
                </span>
              </div>
            ) : result.attendanceMarked ? (
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle className="h-8 w-8" />
                <span className="text-xl font-semibold">
                  Attendance Marked Successfully
                </span>
              </div>
            ) : result.valid ? (
              <div className="flex items-center gap-2 text-yellow-600">
                <AlertCircle className="h-8 w-8" />
                <span className="text-xl font-semibold">
                  Attendance Not Marked
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-red-600">
                <XCircle className="h-8 w-8" />
                <span className="text-xl font-semibold">
                  Verification Failed
                </span>
              </div>
            )}

            {result.message && (
              <p className="text-sm text-muted-foreground">
                {result.message}
              </p>
            )}

            {result.registration && (
              <div className="space-y-4">

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Attendee
                    </p>
                    <p className="font-semibold">
                      {result.registration.attendee?.name}
                    </p>
                    <p className="text-sm">
                      {result.registration.attendee?.rollNo}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {result.registration.attendee?.department}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">
                      Event
                    </p>
                    <p className="font-semibold">
                      {result.registration.event?.title}
                    </p>
                    <p className="text-sm">
                      {result.registration.event?.venue}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {result.registration.status === 'confirmed' && (
                    <Badge variant="default">
                      Confirmed
                    </Badge>
                  )}

                  {result.registration.attended && (
                    <Badge className="bg-green-600 text-white">
                      Present
                    </Badge>
                  )}
                </div>

                {result.registration.attendedAt && (
                  <div className="rounded-lg bg-muted p-3">
                    <p className="text-sm text-muted-foreground">
                      Attendance recorded at
                    </p>
                    <p className="font-medium">
                      {new Date(
                        result.registration.attendedAt
                      ).toLocaleString('en-IN')}
                    </p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
