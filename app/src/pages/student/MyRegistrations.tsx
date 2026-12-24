
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { registrationsAPI } from '../../services/api';
import type { Registration } from '../../types';
import {
  Calendar,
  Ticket,
  Loader2,
  ArrowRight,
  CheckCircle,
  Clock,
  XCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import axios from 'axios';

export default function MyRegistrations() {
  const [registrations, setRegistrations] =
    useState<Registration[]>([]);

  const [loading, setLoading] = useState(true);

  const [cancelling, setCancelling] = useState(false);

  const [selectedRegistration, setSelectedRegistration] =
    useState<Registration | null>(null);

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      setLoading(true);

      const response =
        await registrationsAPI.getMyRegistrations();

      setRegistrations(
        response.data.registrations || []
      );
    } catch (error) {
      console.error('Error fetching registrations:', error);
      toast.error('Unable to load registrations');
    } finally {
      setLoading(false);
    }
  };

  // Cancel the selected registration
  const handleCancellation = async () => {
    if (!selectedRegistration || cancelling) return;

    try {
      setCancelling(true);

      const registrationId =
        selectedRegistration._id ||
        selectedRegistration.id;

      if (!registrationId) {
        toast.error('Invalid registration ID');
        return;
      }

      const response =
        await registrationsAPI.cancelRegistration(
          registrationId
        );

      if (response.data.demoRefund) {
        toast.success(
          `Registration cancelled. Simulated refund: ₹${response.data.refundAmount}`
        );
      } else {
        toast.success(
          'Registration cancelled successfully'
        );
      }

      setSelectedRegistration(null);

      await fetchRegistrations();

    } catch (error) {
      console.error('Cancellation error:', error);

      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message ||
            'Unable to cancel registration'
          : 'Unable to cancel registration'
      );
    } finally {
      setCancelling(false);
    }
  };

  // Display registration status
  const getStatusBadge = (
    status: string,
    paymentStatus: string
  ) => {
    if (status === 'cancelled') {
      return (
        <Badge variant="destructive">
          <XCircle className="h-3 w-3 mr-1" />
          Cancelled
        </Badge>
      );
    }

    if (status === 'refunded') {
      return (
        <Badge variant="secondary">
          Refunded
        </Badge>
      );
    }

    if (status === 'confirmed') {
      return (
        <Badge className="bg-green-500">
          <CheckCircle className="h-3 w-3 mr-1" />
          Confirmed
        </Badge>
      );
    }

    if (paymentStatus === 'pending') {
      return (
        <Badge variant="outline">
          <Clock className="h-3 w-3 mr-1" />
          Payment Pending
        </Badge>
      );
    }

    return (
      <Badge variant="secondary">
        {status}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">
          My Registrations
        </h1>

        <p className="text-muted-foreground">
          View all your event registrations
        </p>
      </div>

      {registrations.length > 0 ? (
        <div className="space-y-4">
          {registrations.map((reg) => {
            const event =
              typeof reg.eventId === 'object'
                ? reg.eventId
                : null;

            if (!event) return null;

            // Allow cancellation only before the event
            const canCancel =
              ['pending', 'confirmed'].includes(reg.status) &&
              !reg.attended &&
              new Date(event.eventDate).getTime() > Date.now();

            return (
              <Card key={reg._id || reg.id}>
                <CardContent className="p-4">

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

                    <div className="flex-1 min-w-0">

                      <div className="flex flex-wrap items-center gap-2 mb-2">

                        {getStatusBadge(
                          reg.status,
                          reg.paymentStatus
                        )}

                        {reg.attended && (
                          <Badge className="bg-blue-500">
                            Attended
                          </Badge>
                        )}

                        {reg.paymentStatus === 'refunded' && (
                          <Badge variant="outline">
                            Payment Refunded
                          </Badge>
                        )}

                      </div>

                      <h3 className="font-semibold text-lg break-words">
                        {event.title}
                      </h3>

                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mt-2">

                        <span className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />

                          {format(
                            new Date(event.eventDate),
                            'MMM d, yyyy'
                          )}
                        </span>

                      </div>

                      <p className="text-sm text-muted-foreground mt-1">
                        Registered on{' '}
                        {format(
                          new Date(reg.registeredAt),
                          'MMM d, yyyy'
                        )}
                      </p>

                      {reg.amountPaid > 0 && (
                        <p className="text-sm font-medium mt-2">
                          {reg.paymentStatus === 'refunded'
                            ? 'Original paid amount'
                            : 'Paid amount'}
                          : ₹{reg.amountPaid}
                        </p>
                      )}

                    </div>

                    <div className="flex flex-col gap-2">

                      {reg.status === 'confirmed' && (
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                        >
                          <Link to="/student/tickets">
                            <Ticket className="h-4 w-4 mr-1" />
                            View Ticket
                          </Link>
                        </Button>
                      )}

                      {canCancel && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-red-500 text-red-600 hover:bg-red-50 hover:text-red-700"
                          onClick={() =>
                            setSelectedRegistration(reg)
                          }
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          Cancel Registration
                        </Button>
                      )}

                      <Button
                        variant="ghost"
                        size="sm"
                        asChild
                      >
                        <Link to={`/events/${event._id || event.id}`}>
                          Details
                          <ArrowRight className="h-4 w-4 ml-1" />
                        </Link>
                      </Button>

                    </div>
                  </div>

                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">

            <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />

            <h3 className="text-lg font-medium">
              No registrations yet
            </h3>

            <p className="text-muted-foreground mb-4">
              Browse events and register for ones you're interested in
            </p>

            <Button asChild>
              <Link to="/events">
                Browse Events
              </Link>
            </Button>

          </CardContent>
        </Card>
      )}

      {/* Cancellation Confirmation Dialog */}

      <Dialog
        open={Boolean(selectedRegistration)}
        onOpenChange={(open) => {
          if (!open && !cancelling) {
            setSelectedRegistration(null);
          }
        }}
      >
        <DialogContent>

          <DialogHeader>

            <DialogTitle>
              Cancel Registration?
            </DialogTitle>

            <DialogDescription>
              Are you sure you want to cancel your registration
              for this event?
            </DialogDescription>

          </DialogHeader>

          <div className="space-y-4">

            <div className="rounded-md bg-red-50 p-4 text-sm text-red-700">
              Cancelling a confirmed registration will invalidate
              your QR ticket and release your reserved seat.
            </div>

            {selectedRegistration?.paymentStatus === 'paid' && (
              <div className="rounded-md bg-yellow-50 p-4 text-sm text-yellow-800">

                <p className="font-semibold">
                  Original paid amount: ₹
                  {selectedRegistration.amountPaid}
                </p>

                <p className="mt-1">
                  Demo payments receive simulated refunds only.
                  No real money will be transferred.
                  Real payment refunds require administrator assistance.
                </p>

              </div>
            )}

            <div className="flex flex-col sm:flex-row justify-end gap-2">

              <Button
                variant="outline"
                disabled={cancelling}
                onClick={() =>
                  setSelectedRegistration(null)
                }
              >
                Keep Registration
              </Button>

              <Button
                variant="destructive"
                disabled={cancelling}
                onClick={handleCancellation}
              >
                {cancelling ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Cancelling...
                  </>
                ) : (
                  'Confirm Cancellation'
                )}
              </Button>

            </div>

          </div>

        </DialogContent>
      </Dialog>

    </div>
  );
}
