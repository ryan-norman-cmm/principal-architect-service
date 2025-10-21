import { useMemo, useState } from 'react';
import type { InitiativeResource } from '../types/initiative';

/**
 * useSearch Hook
 * Client-side search/filter hook for initiative resources
 * Searches across name and description fields
 *
 * @param initiatives - Array of initiatives to search through
 * @returns Object containing filtered results, search term, and setter function
 */
export const useSearch = (initiatives: InitiativeResource[]) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredInitiatives = useMemo(() => {
    if (!searchTerm.trim()) {
      return initiatives;
    }

    const lowerSearchTerm = searchTerm.toLowerCase().trim();

    return initiatives.filter(initiative => {
      const nameMatch = initiative.name.toLowerCase().includes(lowerSearchTerm);
      const descriptionMatch = initiative.description
        ?.toLowerCase()
        .includes(lowerSearchTerm);

      return nameMatch || descriptionMatch;
    });
  }, [initiatives, searchTerm]);

  return {
    searchTerm,
    setSearchTerm,
    filteredInitiatives,
    resultsCount: filteredInitiatives.length,
  };
};
