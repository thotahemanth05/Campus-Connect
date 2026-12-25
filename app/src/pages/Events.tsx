import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Calendar,
  MapPin,
  Users,
  Search,
  Filter,
  X,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { eventsAPI } from '../services/api';
import type { Event } from '../types';

type EventType = 'upcoming' | 'ongoing' | 'past' | 'all';

type LifecycleStatus = 'upcoming' | 'ongoing' | 'completed';

type DisplayEvent = Event & {
  lifecycleStatus?: LifecycleStatus;
};

interface EventQueryParams {
  page: number;
  limit: number;
  status: string;
  category?: string;
  search?: string;
  upcoming?: string;
  ongoing?: string;
  past?: string;
}

const categories = [
  'All',
  'Technical',
  'Cultural',
  'Sports',
  'Workshop',
  'Seminar',
  'Hackathon',
  'Other',
];

const eventFilters: { value: EventType; label: string }[] = [
  { value: 'upcoming', label: 'Upcoming Events' },
  { value: 'ongoing', label: 'Ongoing Events' },
  { value: 'past', label: 'Past Events' },
  { value: 'all', label: 'All Events' },
];

const formatEventDate = (date: string) => {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
};

const formatEventTime = (date: string) => {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(date));
};

const getLifecycleStatus = (
  event: DisplayEvent
): LifecycleStatus => {
  if (event.lifecycleStatus) {
    return event.lifecycleStatus;
  }

  const now = Date.now();
  const start = new Date(event.eventDate).getTime();

  const end = event.eventEndDate
    ? new Date(event.eventEndDate).getTime()
    : start;

  if (start > now) return 'upcoming';
  if (end > now) return 'ongoing';

  return 'completed';
};

export default function Events() {
  const [searchParams, setSearchParams] = useSearchParams();

  const requestedType = searchParams.get('type');

  const eventType: EventType =
    requestedType === 'past' ||
    requestedType === 'ongoing' ||
    requestedType === 'all'
      ? requestedType
      : 'upcoming';

  const [events, setEvents] = useState<DisplayEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError('');

        const params: EventQueryParams = {
          page,
          limit: 12,
          status: 'approved',
        };

        if (selectedCategory !== 'All') {
          params.category = selectedCategory;
        }

        if (eventType === 'upcoming') {
          params.upcoming = 'true';
        } else if (eventType === 'ongoing') {
          params.ongoing = 'true';
        } else if (eventType === 'past') {
          params.past = 'true';
        }

        if (appliedSearch) {
          params.search = appliedSearch;
        }

        const response = await eventsAPI.getEvents(params);

        if (!active) return;

        setEvents(response.data.events || []);
        setTotalPages(
          Math.max(1, response.data.pagination?.pages || 1)
        );
      } catch (err) {
        if (!active) return;

        console.error('Error fetching events:', err);

        setEvents([]);
        setError('Unable to load events. Please try again.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void fetchEvents();

    return () => {
      active = false;
    };
  }, [
    selectedCategory,
    eventType,
    page,
    appliedSearch,
    retryCount,
  ]);

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(searchQuery.trim());
  };

  const handleEventTypeChange = (type: EventType) => {
    setPage(1);
    setSearchParams({ type });
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setPage(1);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setAppliedSearch('');
    setSelectedCategory('All');
    setPage(1);
    setSearchParams({ type: 'upcoming' });
  };

  const hasFilters =
    searchQuery !== '' ||
    appliedSearch !== '' ||
    selectedCategory !== 'All' ||
    eventType !== 'upcoming';

  return (
    <div className="min-h-screen bg-background">

      {/* Header */}
      <div className="bg-muted/50 border-b">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-2">
            Events
          </h1>

          <p className="text-muted-foreground">
            Discover upcoming, ongoing and completed
            events at your campus.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">

        {/* Event Type Filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          {eventFilters.map((filter) => (
            <Button
              key={filter.value}
              variant={
                eventType === filter.value
                  ? 'default'
                  : 'outline'
              }
              onClick={() =>
                handleEventTypeChange(filter.value)
              }
            >
              {filter.label}
            </Button>
          ))}
        </div>

        {/* Search and Category Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">

          <form
            onSubmit={handleSearch}
            className="flex flex-1 gap-2"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

              <Input
                placeholder="Search events..."
                value={searchQuery}
                onChange={(e) =>
                  setSearchQuery(e.target.value)
                }
                className="pl-10"
                maxLength={100}
              />
            </div>

            <Button type="submit" variant="outline">
              Search
            </Button>
          </form>

          <div className="flex gap-2 flex-wrap">

            <Select
              value={selectedCategory}
              onValueChange={handleCategoryChange}
            >
              <SelectTrigger className="w-[160px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>

              <SelectContent>
                {categories.map((category) => (
                  <SelectItem
                    key={category}
                    value={category}
                  >
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {hasFilters && (
              <Button
                variant="outline"
                onClick={clearFilters}
              >
                <X className="h-4 w-4 mr-2" />
                Clear
              </Button>
            )}
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

            {Array.from({ length: 8 }, (_, i) => (
              <Card key={i} className="animate-pulse">

                <div className="h-48 bg-muted rounded-t-lg" />

                <CardContent className="p-4 space-y-3">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </CardContent>

              </Card>
            ))}

          </div>

        ) : error ? (

          /* Error State */
          <div className="text-center py-16">

            <AlertCircle className="h-16 w-16 mx-auto text-destructive mb-4" />

            <h3 className="text-xl font-medium mb-2">
              Unable to load events
            </h3>

            <p className="text-muted-foreground mb-4">
              {error}
            </p>

            <Button
              onClick={() => setRetryCount(count => count + 1)}
            >
              Try Again
            </Button>

          </div>

        ) : events.length > 0 ? (

          <>
            {/* Events Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

              {events.map((event) => {
                const lifecycle = getLifecycleStatus(event);

                return (
                  <Link
                    key={event.id}
                    to={`/events/${event.id}`}
                  >
                    <Card className="h-full hover:shadow-lg transition-shadow overflow-hidden group">

                      {/* Event Banner */}
                      <div className="h-48 bg-muted relative overflow-hidden">

                        {event.bannerImage ? (
                          <img
                            src={event.bannerImage}
                            alt={event.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
                            <Calendar className="h-12 w-12 text-primary/40" />
                          </div>
                        )}

                        <div className="absolute top-2 right-2">
                          <Badge
                            variant={
                              event.isPaid
                                ? 'default'
                                : 'secondary'
                            }
                          >
                            {event.isPaid
                              ? `₹${event.price}`
                              : 'Free'}
                          </Badge>
                        </div>

                      </div>

                      {/* Event Information */}
                      <CardContent className="p-4">

                        <div className="flex items-center flex-wrap gap-2 mb-2">

                          <Badge variant="outline">
                            {event.category || 'Other'}
                          </Badge>

                          {lifecycle === 'upcoming' && (
                            <Badge className="bg-blue-600 text-white">
                              Upcoming
                            </Badge>
                          )}

                          {lifecycle === 'ongoing' && (
                            <Badge className="bg-green-600 text-white">
                              Ongoing
                            </Badge>
                          )}

                          {lifecycle === 'completed' && (
                            <Badge variant="secondary">
                              Completed
                            </Badge>
                          )}

                          {lifecycle === 'upcoming' &&
                            event.isRegistrationOpen && (
                              <Badge className="bg-green-600 text-white">
                                Open
                              </Badge>
                            )}

                        </div>

                        <h3 className="font-semibold text-lg mb-2 line-clamp-1">
                          {event.title}
                        </h3>

                        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                          {event.shortDescription ||
                            event.description}
                        </p>

                        <div className="space-y-2 text-sm">

                          <div className="flex items-center text-muted-foreground">
                            <Calendar className="h-4 w-4 mr-2 shrink-0" />
                            {formatEventDate(event.eventDate)}
                          </div>

                          <div className="flex items-center text-muted-foreground">
                            <Clock className="h-4 w-4 mr-2 shrink-0" />
                            {formatEventTime(event.eventDate)} IST
                          </div>

                          <div className="flex items-center text-muted-foreground">
                            <MapPin className="h-4 w-4 mr-2 shrink-0" />
                            {event.venue}
                          </div>

                          <div className="flex items-center text-muted-foreground">
                            <Users className="h-4 w-4 mr-2 shrink-0" />

                            {event.registeredCount || 0}
                            {' / '}
                            {event.maxCapacity || '∞'}
                            {' registered'}
                          </div>

                        </div>

                        <div className="mt-4 pt-3 border-t">
                          <span className="text-sm font-medium">
                            {lifecycle === 'completed'
                              ? 'View Event & Reviews →'
                              : 'View Event Details →'}
                          </span>
                        </div>

                      </CardContent>
                    </Card>
                  </Link>
                );
              })}

            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">

                <Button
                  variant="outline"
                  onClick={() =>
                    setPage(p => Math.max(1, p - 1))
                  }
                  disabled={page === 1}
                >
                  Previous
                </Button>

                <span className="flex items-center px-4">
                  Page {page} of {totalPages}
                </span>

                <Button
                  variant="outline"
                  onClick={() =>
                    setPage(p => Math.min(totalPages, p + 1))
                  }
                  disabled={page >= totalPages}
                >
                  Next
                </Button>

              </div>
            )}
          </>

        ) : (

          /* Empty State */
          <div className="text-center py-16">

            <Calendar className="h-16 w-16 mx-auto text-muted-foreground mb-4" />

            <h3 className="text-xl font-medium mb-2">
              {eventType === 'past'
                ? 'No past events found'
                : eventType === 'ongoing'
                  ? 'No ongoing events found'
                  : eventType === 'upcoming'
                    ? 'No upcoming events found'
                    : 'No events found'}
            </h3>

            <p className="text-muted-foreground mb-4">
              Try adjusting your filters or search query.
            </p>

            <Button
              variant="outline"
              onClick={() => handleEventTypeChange('all')}
            >
              Browse All Events
            </Button>

          </div>
        )}

      </div>
    </div>
  );
}