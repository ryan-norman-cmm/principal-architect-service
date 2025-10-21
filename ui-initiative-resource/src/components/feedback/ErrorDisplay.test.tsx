import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { ErrorDisplay } from './ErrorDisplay';

describe('ErrorDisplay', () => {
  it('should render error message', () => {
    render(<ErrorDisplay message='Something went wrong' />);

    expect(screen.getByText('Error Loading Data')).toBeInTheDocument();
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  });

  it('should render retry button when onRetry is provided', () => {
    const mockRetry = vi.fn();
    render(<ErrorDisplay message='Network error' onRetry={mockRetry} />);

    expect(
      screen.getByRole('button', { name: 'Retry loading data' })
    ).toBeInTheDocument();
  });

  it('should not render retry button when onRetry is not provided', () => {
    render(<ErrorDisplay message='Network error' />);

    expect(
      screen.queryByRole('button', { name: 'Retry loading data' })
    ).not.toBeInTheDocument();
  });

  it('should call onRetry when retry button is clicked', async () => {
    const mockRetry = vi.fn();
    const user = userEvent.setup();

    render(<ErrorDisplay message='Network error' onRetry={mockRetry} />);

    const retryButton = screen.getByRole('button', {
      name: 'Retry loading data',
    });
    await user.click(retryButton);

    expect(mockRetry).toHaveBeenCalledTimes(1);
  });

  it('should have proper ARIA attributes for accessibility', () => {
    render(<ErrorDisplay message='Test error' />);

    const alert = screen.getByRole('alert');
    expect(alert).toBeInTheDocument();
    expect(alert).toHaveAttribute('aria-live', 'assertive');
  });

  it('should display error icon', () => {
    const { container } = render(<ErrorDisplay message='Test error' />);

    const icon = container.querySelector('svg');
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveAttribute('aria-hidden', 'true');
  });
});
