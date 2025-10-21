import { renderHook, act } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { useSearch } from './useSearch';
import type { InitiativeResource } from '../types/initiative';

const mockInitiatives: InitiativeResource[] = [
  {
    id: '1',
    name: 'Cloud Migration Initiative',
    description: 'Migrate legacy systems to cloud infrastructure',
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },
  {
    id: '2',
    name: 'Security Enhancement',
    description: 'Improve application security measures',
    createdAt: '2025-01-02T00:00:00Z',
    updatedAt: '2025-01-02T00:00:00Z',
  },
  {
    id: '3',
    name: 'Mobile App Development',
    description: 'Develop new mobile application for customers',
    createdAt: '2025-01-03T00:00:00Z',
    updatedAt: '2025-01-03T00:00:00Z',
  },
];

describe('useSearch', () => {
  it('should return all initiatives when search term is empty', () => {
    const { result } = renderHook(() => useSearch(mockInitiatives));

    expect(result.current.filteredInitiatives).toEqual(mockInitiatives);
    expect(result.current.resultsCount).toBe(3);
    expect(result.current.searchTerm).toBe('');
  });

  it('should filter initiatives by name', () => {
    const { result } = renderHook(() => useSearch(mockInitiatives));

    act(() => {
      result.current.setSearchTerm('Cloud');
    });

    expect(result.current.filteredInitiatives).toHaveLength(1);
    expect(result.current.filteredInitiatives[0].name).toBe(
      'Cloud Migration Initiative'
    );
    expect(result.current.resultsCount).toBe(1);
  });

  it('should filter initiatives by description', () => {
    const { result } = renderHook(() => useSearch(mockInitiatives));

    act(() => {
      result.current.setSearchTerm('security');
    });

    expect(result.current.filteredInitiatives).toHaveLength(1);
    expect(result.current.filteredInitiatives[0].name).toBe(
      'Security Enhancement'
    );
  });

  it('should be case-insensitive', () => {
    const { result } = renderHook(() => useSearch(mockInitiatives));

    act(() => {
      result.current.setSearchTerm('MOBILE');
    });

    expect(result.current.filteredInitiatives).toHaveLength(1);
    expect(result.current.filteredInitiatives[0].name).toBe(
      'Mobile App Development'
    );
  });

  it('should handle partial matches', () => {
    const { result } = renderHook(() => useSearch(mockInitiatives));

    act(() => {
      result.current.setSearchTerm('app');
    });

    // Should match both "Mobile App Development" and "application security"
    expect(result.current.filteredInitiatives).toHaveLength(2);
  });

  it('should trim whitespace from search term', () => {
    const { result } = renderHook(() => useSearch(mockInitiatives));

    act(() => {
      result.current.setSearchTerm('  Cloud  ');
    });

    expect(result.current.filteredInitiatives).toHaveLength(1);
    expect(result.current.filteredInitiatives[0].name).toBe(
      'Cloud Migration Initiative'
    );
  });

  it('should return empty array when no matches found', () => {
    const { result } = renderHook(() => useSearch(mockInitiatives));

    act(() => {
      result.current.setSearchTerm('nonexistent');
    });

    expect(result.current.filteredInitiatives).toHaveLength(0);
    expect(result.current.resultsCount).toBe(0);
  });

  it('should update search term correctly', () => {
    const { result } = renderHook(() => useSearch(mockInitiatives));

    act(() => {
      result.current.setSearchTerm('Cloud');
    });

    expect(result.current.searchTerm).toBe('Cloud');

    act(() => {
      result.current.setSearchTerm('Security');
    });

    expect(result.current.searchTerm).toBe('Security');
  });

  it('should handle initiatives without description', () => {
    const initiativesWithoutDesc: InitiativeResource[] = [
      {
        id: '1',
        name: 'Test Initiative',
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-01T00:00:00Z',
      },
    ];

    const { result } = renderHook(() => useSearch(initiativesWithoutDesc));

    act(() => {
      result.current.setSearchTerm('Test');
    });

    expect(result.current.filteredInitiatives).toHaveLength(1);
  });
});
