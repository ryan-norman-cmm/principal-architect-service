import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { ExternalLink } from 'lucide-react';
import type { InitiativeResource } from '../../types/initiative';

interface InitiativeCardProps {
  initiative: InitiativeResource;
}

/**
 * InitiativeCard Component
 * Displays a single initiative with name, description, and external links
 * Implements WCAG 2.1 AA accessibility standards
 *
 * @param initiative - Initiative resource data to display
 */
export const InitiativeCard = ({ initiative }: InitiativeCardProps) => {
  const truncateDescription = (text: string | undefined, maxLength: number = 150): string => {
    if (!text) return 'No description available';
    if (text.length <= maxLength) return text;
    return `${text.substring(0, maxLength)}...`;
  };

  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return 'Invalid date';
    }
  };

  return (
    <Card className="h-full flex flex-col hover:shadow-lg transition-shadow duration-200">
      <CardHeader>
        <CardTitle className="text-lg font-semibold line-clamp-2">
          {initiative.name}
        </CardTitle>
        <CardDescription className="text-sm text-gray-500">
          Updated: {formatDate(initiative.updatedAt)}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-grow">
        <p className="text-sm text-gray-700 line-clamp-4">
          {truncateDescription(initiative.description)}
        </p>
      </CardContent>

      <CardFooter className="flex gap-2 flex-wrap">
        {initiative.confluenceUrl && (
          <Button
            variant="outline"
            size="sm"
            asChild
            className="gap-2"
          >
            <a
              href={initiative.confluenceUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open Confluence page for ${initiative.name}`}
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              Confluence
            </a>
          </Button>
        )}

        {initiative.jiraUrl && (
          <Button
            variant="outline"
            size="sm"
            asChild
            className="gap-2"
          >
            <a
              href={initiative.jiraUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open Jira page for ${initiative.name}`}
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              Jira
            </a>
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};
