import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('should render default message when no props are provided', () => {
    render(<EmptyState />);

    expect(
      screen.getByText('No initiative resources available')
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'There are currently no initiative resources to display.'
      )
    ).toBeInTheDocument();
  });

  it('should render custom message when provided', () => {
    render(<EmptyState message='Custom empty message' />);

    expect(screen.getByText('Custom empty message')).toBeInTheDocument();
  });

  it('should render search-specific message when searchTerm is provided', () => {
    render(<EmptyState searchTerm='test query' />);

    expect(
      screen.getByText('No initiatives found matching "test query"')
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Try adjusting your search terms/)
    ).toBeInTheDocument();
  });

  it('should have proper ARIA attributes for accessibility', () => {
    render(<EmptyState />);

    const status = screen.getByRole('status');
    expect(status).toBeInTheDocument();
    expect(status).toHaveAttribute('aria-live', 'polite');
  });

  it('should display icon with aria-hidden', () => {
    const { container } = render(<EmptyState />);

    const icon = container.querySelector('svg');
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveAttribute('aria-hidden', 'true');
  });
});
