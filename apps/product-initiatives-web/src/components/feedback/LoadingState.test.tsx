import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { LoadingState } from './LoadingState';

describe('LoadingState', () => {
  it('should render default number of skeleton cards (6)', () => {
    const { container } = render(<LoadingState />);
    const cards = container.querySelectorAll('[class*="card"]');
    expect(cards.length).toBeGreaterThanOrEqual(6);
  });

  it('should render custom number of skeleton cards', () => {
    const { container } = render(<LoadingState count={3} />);
    const cards = container.querySelectorAll('[class*="card"]');
    expect(cards.length).toBeGreaterThanOrEqual(3);
  });

  it('should have proper ARIA attributes for accessibility', () => {
    render(<LoadingState />);

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByLabelText('Loading initiatives')).toBeInTheDocument();
    expect(
      screen.getByText('Loading initiative resources...')
    ).toBeInTheDocument();
  });

  it('should apply responsive grid classes', () => {
    render(<LoadingState />);

    const grid = screen.getByRole('status');
    expect(grid).toHaveClass('grid');
    expect(grid).toHaveClass('grid-cols-1');
    expect(grid).toHaveClass('md:grid-cols-2');
    expect(grid).toHaveClass('lg:grid-cols-3');
  });
});
