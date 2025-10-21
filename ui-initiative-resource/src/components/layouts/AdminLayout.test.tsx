import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { AdminLayout } from './AdminLayout';

describe('AdminLayout', () => {
  it('should render header with title', () => {
    render(
      <AdminLayout>
        <div>Test Content</div>
      </AdminLayout>
    );

    expect(screen.getByText('Initiative Resources')).toBeInTheDocument();
    expect(
      screen.getByText('Manage and view all initiative resources')
    ).toBeInTheDocument();
  });

  it('should render children content', () => {
    render(
      <AdminLayout>
        <div data-testid='test-content'>Test Content</div>
      </AdminLayout>
    );

    expect(screen.getByTestId('test-content')).toBeInTheDocument();
  });

  it('should have proper semantic HTML structure', () => {
    render(
      <AdminLayout>
        <div>Test Content</div>
      </AdminLayout>
    );

    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('should render footer', () => {
    render(
      <AdminLayout>
        <div>Test Content</div>
      </AdminLayout>
    );

    expect(screen.getByText(/Principal Architect Service/)).toBeInTheDocument();
  });
});
