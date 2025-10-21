import { Skeleton } from '../ui/skeleton';
import { Card, CardContent, CardFooter, CardHeader } from '../ui/card';

/**
 * LoadingState Component
 * Skeleton loading state for initiative cards grid
 * Shows placeholder cards while data is being fetched
 *
 * @param count - Number of skeleton cards to display (default: 6)
 */
export const LoadingState = ({ count = 6 }: { count?: number }) => {
  return (
    <div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      role="status"
      aria-label="Loading initiatives"
    >
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index} className="h-full flex flex-col">
          <CardHeader>
            <Skeleton className="h-6 w-3/4 mb-2" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>

          <CardContent className="flex-grow">
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-2/3" />
          </CardContent>

          <CardFooter className="flex gap-2">
            <Skeleton className="h-9 w-28" />
            <Skeleton className="h-9 w-20" />
          </CardFooter>
        </Card>
      ))}
      <span className="sr-only">Loading initiative resources...</span>
    </div>
  );
};
