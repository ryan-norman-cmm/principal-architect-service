import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { InitiativeCardsGrid } from './InitiativeCardsGrid';
import type { InitiativeResource } from '../../types/initiative';

const mockInitiatives: InitiativeResource[] = [
  {
    id: '1',
    name: 'Initiative 1',
    description: 'Description 1',
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },
  {
    id: '2',
    name: 'Initiative 2',
    description: 'Description 2',
    createdAt: '2025-01-02T00:00:00Z',
    updatedAt: '2025-01-02T00:00:00Z',
  },
  {
    id: '3',
    name: 'Initiative 3',
    description: 'Description 3',
    createdAt: '2025-01-03T00:00:00Z',
    updatedAt: '2025-01-03T00:00:00Z',
  },
];

describe('InitiativeCardsGrid', () => {
  it('should render all initiatives', () => {
    render(<InitiativeCardsGrid initiatives={mockInitiatives} />);

    expect(screen.getByText('Initiative 1')).toBeInTheDocument();
    expect(screen.getByText('Initiative 2')).toBeInTheDocument();
    expect(screen.getByText('Initiative 3')).toBeInTheDocument();
  });

  it('should render empty grid when no initiatives are provided', () => {
    render(<InitiativeCardsGrid initiatives={[]} />);

    const list = screen.getByRole('list');
    expect(list).toBeInTheDocument();
    expect(list.children.length).toBe(0);
  });

  it('should have proper ARIA attributes', () => {
    render(<InitiativeCardsGrid initiatives={mockInitiatives} />);

    const list = screen.getByRole('list', {
      name: 'Initiative resources list',
    });
    expect(list).toBeInTheDocument();

    const listItems = screen.getAllByRole('listitem');
    expect(listItems).toHaveLength(3);
  });

  it('should apply responsive grid classes', () => {
    render(<InitiativeCardsGrid initiatives={mockInitiatives} />);

    const grid = screen.getByRole('list');
    expect(grid).toHaveClass('grid');
    expect(grid).toHaveClass('grid-cols-1');
    expect(grid).toHaveClass('md:grid-cols-2');
    expect(grid).toHaveClass('lg:grid-cols-3');
  });
});
