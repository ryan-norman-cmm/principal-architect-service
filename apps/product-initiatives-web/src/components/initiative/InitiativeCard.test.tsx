import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { InitiativeCard } from './InitiativeCard';
import type { InitiativeResource } from '../../types/initiative';

const mockInitiative: InitiativeResource = {
  id: '1',
  name: 'Test Initiative',
  description: 'This is a test description',
  confluenceUrl: 'https://confluence.example.com/page1',
  jiraUrl: 'https://jira.example.com/ticket1',
  createdAt: '2025-01-01T00:00:00Z',
  updatedAt: '2025-01-15T12:00:00Z',
};

describe('InitiativeCard', () => {
  it('should render initiative name', () => {
    render(<InitiativeCard initiative={mockInitiative} />);
    expect(screen.getByText('Test Initiative')).toBeInTheDocument();
  });

  it('should render initiative description', () => {
    render(<InitiativeCard initiative={mockInitiative} />);
    expect(screen.getByText('This is a test description')).toBeInTheDocument();
  });

  it('should truncate long descriptions to 150 characters', () => {
    const longDescription = 'a'.repeat(200);
    const initiativeWithLongDesc = {
      ...mockInitiative,
      description: longDescription,
    };

    render(<InitiativeCard initiative={initiativeWithLongDesc} />);
    const description = screen.getByText(/aaa.../);
    expect(description.textContent?.length).toBeLessThanOrEqual(154); // 150 + '...'
  });

  it('should render Confluence link when confluenceUrl is provided', () => {
    render(<InitiativeCard initiative={mockInitiative} />);
    const confluenceLink = screen.getByRole('link', { name: /Confluence/i });
    expect(confluenceLink).toHaveAttribute(
      'href',
      'https://confluence.example.com/page1'
    );
    expect(confluenceLink).toHaveAttribute('target', '_blank');
    expect(confluenceLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('should render Jira link when jiraUrl is provided', () => {
    render(<InitiativeCard initiative={mockInitiative} />);
    const jiraLink = screen.getByRole('link', { name: /Jira/i });
    expect(jiraLink).toHaveAttribute(
      'href',
      'https://jira.example.com/ticket1'
    );
    expect(jiraLink).toHaveAttribute('target', '_blank');
    expect(jiraLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('should not render Confluence link when confluenceUrl is missing', () => {
    const initiativeWithoutConfluence = {
      ...mockInitiative,
      confluenceUrl: undefined,
    };

    render(<InitiativeCard initiative={initiativeWithoutConfluence} />);
    expect(
      screen.queryByRole('link', { name: /Confluence/i })
    ).not.toBeInTheDocument();
  });

  it('should format update date correctly', () => {
    render(<InitiativeCard initiative={mockInitiative} />);
    expect(screen.getByText(/Updated: Jan 15, 2025/)).toBeInTheDocument();
  });

  it('should display fallback text when description is missing', () => {
    const initiativeWithoutDesc = {
      ...mockInitiative,
      description: undefined,
    };

    render(<InitiativeCard initiative={initiativeWithoutDesc} />);
    expect(screen.getByText('No description available')).toBeInTheDocument();
  });

  it('should have accessible labels for external links', () => {
    render(<InitiativeCard initiative={mockInitiative} />);

    expect(
      screen.getByRole('link', {
        name: `Open Confluence page for ${mockInitiative.name}`,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', {
        name: `Open Jira page for ${mockInitiative.name}`,
      })
    ).toBeInTheDocument();
  });
});
