import { Search, X } from 'lucide-react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  resultsCount?: number;
}

/**
 * SearchBar Component
 * Search input with clear button and results count
 * Implements WCAG 2.1 AA accessibility standards
 *
 * @param value - Current search term
 * @param onChange - Callback function when search term changes
 * @param placeholder - Placeholder text for input (optional)
 * @param resultsCount - Number of search results to display (optional)
 */
export const SearchBar = ({
  value,
  onChange,
  placeholder = 'Search initiatives...',
  resultsCount,
}: SearchBarProps) => {
  const handleClear = () => {
    onChange('');
  };

  return (
    <div className='w-full space-y-2'>
      <div className='relative'>
        <Search
          className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400'
          aria-hidden='true'
        />
        <Input
          type='text'
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className='pl-10 pr-10'
          aria-label='Search initiatives'
          aria-describedby={
            resultsCount !== undefined ? 'search-results-count' : undefined
          }
        />
        {value && (
          <Button
            variant='ghost'
            size='sm'
            onClick={handleClear}
            className='absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0'
            aria-label='Clear search'
          >
            <X className='h-4 w-4' aria-hidden='true' />
          </Button>
        )}
      </div>

      {resultsCount !== undefined && value && (
        <p
          id='search-results-count'
          className='text-sm text-gray-600'
          role='status'
          aria-live='polite'
        >
          {resultsCount === 0
            ? 'No results found'
            : `${resultsCount} ${
                resultsCount === 1 ? 'result' : 'results'
              } found`}
        </p>
      )}
    </div>
  );
};
