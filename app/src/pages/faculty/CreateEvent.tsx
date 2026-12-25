import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { eventsAPI } from '../../services/api';
import { Loader2, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

const categories = [
  'Technical',
  'Cultural',
  'Sports',
  'Workshop',
  'Seminar',
  'Hackathon',
  'Other'
];

interface CreateEventPayload {
  title: string;
  description: string;
  eventDate: string;
  venue: string;
  registrationStart: string;
  registrationEnd: string;
  category: string;
  isPaid: boolean;
  price: number;
  shortDescription?: string;
  eventEndDate?: string;
  maxCapacity?: number;
}

interface ApiErrorResponse {
  message?: string;
  errors?: { msg: string }[];
}

// Convert Indian Standard Time to UTC
const convertISTToUTC = (value: string): string => {
  return new Date(`${value}+05:30`).toISOString();
};

export default function CreateEvent() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [isPaid, setIsPaid] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    shortDescription: '',
    eventDate: '',
    eventEndDate: '',
    venue: '',
    registrationStart: '',
    registrationEnd: '',
    category: '',
    price: 0,
    maxCapacity: ''
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loading) return;

    if (!formData.category) {
      toast.error('Please select an event category');
      return;
    }

    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.venue.trim() ||
      !formData.eventDate ||
      !formData.registrationStart ||
      !formData.registrationEnd
    ) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);

    try {
      const eventDate = convertISTToUTC(formData.eventDate);

      const registrationStart = convertISTToUTC(
        formData.registrationStart
      );

      const registrationEnd = convertISTToUTC(
        formData.registrationEnd
      );

      const eventEndDate = formData.eventEndDate
        ? convertISTToUTC(formData.eventEndDate)
        : undefined;

      // Validate registration timings
      if (new Date(registrationStart) >= new Date(registrationEnd)) {
        toast.error(
          'Registration closing time must be after opening time'
        );
        return;
      }

      if (new Date(registrationEnd) > new Date(eventDate)) {
        toast.error(
          'Registration must close before or at the event start time'
        );
        return;
      }

      // Validate event timings
      if (new Date(eventDate) <= new Date()) {
        toast.error('Event start time must be in the future');
        return;
      }

      if (
        eventEndDate &&
        new Date(eventEndDate) <= new Date(eventDate)
      ) {
        toast.error(
          'Event end time must be after the start time'
        );
        return;
      }

      const price = isPaid ? Number(formData.price) : 0;

      if (isPaid && (!Number.isFinite(price) || price < 1)) {
        toast.error('Please enter a valid event price');
        return;
      }

      const data: CreateEventPayload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        eventDate,
        venue: formData.venue.trim(),
        registrationStart,
        registrationEnd,
        category: formData.category,
        isPaid,
        price
      };

      // Include optional fields only when provided
      if (formData.shortDescription.trim()) {
        data.shortDescription = formData.shortDescription.trim();
      }

      if (eventEndDate) {
        data.eventEndDate = eventEndDate;
      }

      if (formData.maxCapacity) {
        const capacity = Number(formData.maxCapacity);

        if (!Number.isInteger(capacity) || capacity < 1) {
          toast.error('Please enter a valid maximum capacity');
          return;
        }

        data.maxCapacity = capacity;
      }

      await eventsAPI.createEvent(data);

      toast.success(
        'Event created successfully! Pending admin approval.'
      );

      navigate('/faculty/events');

    } catch (error: unknown) {
      console.error('Error creating event:', error);

      if (isAxiosError<ApiErrorResponse>(error)) {
        toast.error(
          error.response?.data?.errors?.[0]?.msg ||
          error.response?.data?.message ||
          'Failed to create event'
        );
      } else if (error instanceof RangeError) {
        toast.error('Please enter valid event and registration dates');
      } else {
        toast.error('Failed to create event');
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={() => navigate('/faculty/dashboard')}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div>
          <h1 className="text-3xl font-bold">Create Event</h1>
          <p className="text-muted-foreground">
            Submit a new event for approval
          </p>
        </div>
      </div>

      <Card className="max-w-2xl">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">

            <div className="space-y-2">
              <Label htmlFor="title">Event Title *</Label>
              <Input
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g., Annual Tech Fest"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="shortDescription">
                Short Description
              </Label>
              <Input
                id="shortDescription"
                name="shortDescription"
                value={formData.shortDescription}
                onChange={handleChange}
                placeholder="Brief description (shown in listings)"
                maxLength={200}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">
                Full Description *
              </Label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Detailed description of the event"
                rows={5}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) =>
                    setFormData((previous) => ({
                      ...previous,
                      category: value
                    }))
                  }
                >
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>

                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="venue">Venue *</Label>
                <Input
                  id="venue"
                  name="venue"
                  value={formData.venue}
                  onChange={handleChange}
                  placeholder="e.g., Main Auditorium"
                  required
                />
              </div>
            </div>

            <div className="rounded-lg border bg-muted/30 p-3">
              <p className="text-sm text-muted-foreground">
                All event and registration timings are in Indian
                Standard Time (IST).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="eventDate">
                  Event Date & Time *
                </Label>
                <Input
                  id="eventDate"
                  name="eventDate"
                  type="datetime-local"
                  value={formData.eventDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="eventEndDate">
                  End Date & Time (Optional)
                </Label>
                <Input
                  id="eventEndDate"
                  name="eventEndDate"
                  type="datetime-local"
                  value={formData.eventEndDate}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="registrationStart">
                  Registration Opens *
                </Label>
                <Input
                  id="registrationStart"
                  name="registrationStart"
                  type="datetime-local"
                  value={formData.registrationStart}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="registrationEnd">
                  Registration Closes *
                </Label>
                <Input
                  id="registrationEnd"
                  name="registrationEnd"
                  type="datetime-local"
                  value={formData.registrationEnd}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxCapacity">
                Maximum Capacity (Optional)
              </Label>
              <Input
                id="maxCapacity"
                name="maxCapacity"
                type="number"
                value={formData.maxCapacity}
                onChange={handleChange}
                placeholder="Leave empty for unlimited"
                min={1}
                step={1}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="isPaid"
                checked={isPaid}
                onCheckedChange={setIsPaid}
              />
              <Label htmlFor="isPaid">
                This is a paid event
              </Label>
            </div>

            {isPaid && (
              <div className="space-y-2">
                <Label htmlFor="price">Price (₹) *</Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="e.g., 100"
                  min={1}
                  required={isPaid}
                />
              </div>
            )}

            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/faculty/dashboard')}
                disabled={loading}
              >
                Cancel
              </Button>

              <Button type="submit" disabled={loading}>
                {loading && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Create Event
              </Button>
            </div>

          </form>
        </CardContent>
      </Card>
    </div>
  );
}