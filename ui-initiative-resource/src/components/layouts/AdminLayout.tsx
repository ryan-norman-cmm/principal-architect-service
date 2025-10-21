import type { ReactNode } from 'react';

interface AdminLayoutProps {
  children: ReactNode;
}

/**
 * AdminLayout Component
 * Provides consistent layout structure with header and main content area
 * Implements WCAG 2.1 AA compliant semantic HTML
 */
export const AdminLayout = ({ children }: AdminLayoutProps) => {
  return (
    <div className='min-h-screen bg-gray-50'>
      <header className='bg-white shadow-sm border-b border-gray-200'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4'>
          <h1 className='text-2xl font-bold text-gray-900'>
            Initiative Resources
          </h1>
          <p className='text-sm text-gray-600 mt-1'>
            Manage and view all initiative resources
          </p>
        </div>
      </header>

      <main
        className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'
        role='main'
        aria-label='Main content'
      >
        {children}
      </main>

      <footer className='bg-white border-t border-gray-200 mt-auto'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4'>
          <p className='text-sm text-gray-500 text-center'>
            Principal Architect Service - Initiative Resources
          </p>
        </div>
      </footer>
    </div>
  );
};
