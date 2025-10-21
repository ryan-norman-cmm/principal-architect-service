import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { SearchBar } from './SearchBar';

describe('SearchBar', () => {
  it('should render with default placeholder', () => {
    render(<SearchBar value='' onChange={vi.fn()} />);

    expect(
      screen.getByPlaceholderText('Search initiatives...')
    ).toBeInTheDocument();
  });

  it('should render with custom placeholder', () => {
    render(
      <SearchBar value='' onChange={vi.fn()} placeholder='Custom placeholder' />
    );

    expect(
      screen.getByPlaceholderText('Custom placeholder')
    ).toBeInTheDocument();
  });

  it('should call onChange when typing', async () => {
    const mockOnChange = vi.fn();
    const user = userEvent.setup();

    render(<SearchBar value='' onChange={mockOnChange} />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'test');

    expect(mockOnChange).toHaveBeenCalledTimes(4); // Once for each character
  });

  it('should display current value', () => {
    render(<SearchBar value='test query' onChange={vi.fn()} />);

    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input.value).toBe('test query');
  });

  it('should show clear button when value is not empty', () => {
    render(<SearchBar value='test' onChange={vi.fn()} />);

    expect(
      screen.getByRole('button', { name: 'Clear search' })
    ).toBeInTheDocument();
  });

  it('should not show clear button when value is empty', () => {
    render(<SearchBar value='' onChange={vi.fn()} />);

    expect(
      screen.queryByRole('button', { name: 'Clear search' })
    ).not.toBeInTheDocument();
  });

  it('should clear search when clear button is clicked', async () => {
    const mockOnChange = vi.fn();
    const user = userEvent.setup();

    render(<SearchBar value='test' onChange={mockOnChange} />);

    const clearButton = screen.getByRole('button', { name: 'Clear search' });
    await user.click(clearButton);

    expect(mockOnChange).toHaveBeenCalledWith('');
  });

  it('should display results count when provided', () => {
    render(<SearchBar value='test' onChange={vi.fn()} resultsCount={5} />);

    expect(screen.getByText('5 results found')).toBeInTheDocument();
  });

  it('should display singular result text when count is 1', () => {
    render(<SearchBar value='test' onChange={vi.fn()} resultsCount={1} />);

    expect(screen.getByText('1 result found')).toBeInTheDocument();
  });

  it('should display no results message when count is 0', () => {
    render(<SearchBar value='test' onChange={vi.fn()} resultsCount={0} />);

    expect(screen.getByText('No results found')).toBeInTheDocument();
  });

  it('should not display results count when value is empty', () => {
    render(<SearchBar value='' onChange={vi.fn()} resultsCount={5} />);

    expect(screen.queryByText('5 results found')).not.toBeInTheDocument();
  });

  it('should have proper ARIA attributes', () => {
    render(<SearchBar value='test' onChange={vi.fn()} resultsCount={5} />);

    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('aria-label', 'Search initiatives');
    expect(input).toHaveAttribute('aria-describedby', 'search-results-count');

    const resultsCount = screen.getByText('5 results found');
    expect(resultsCount).toHaveAttribute('role', 'status');
    expect(resultsCount).toHaveAttribute('aria-live', 'polite');
  });

  it('should render search icon', () => {
    const { container } = render(<SearchBar value='' onChange={vi.fn()} />);

    const icon = container.querySelector('svg');
    expect(icon).toBeInTheDocument();
  });
});
