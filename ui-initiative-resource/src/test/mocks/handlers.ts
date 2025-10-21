import { http, HttpResponse } from 'msw';
import type { InitiativeResource } from '../../types/initiative';

/**
 * Mock initiative data for testing
 * Includes edge cases as per requirements:
 * - Valid initiative with all fields
 * - Initiative with missing Confluence URL
 * - Initiative with 500+ character description
 * - Initiative with special characters in name
 */
export const mockInitiatives: InitiativeResource[] = [
  {
    id: '1',
    name: 'Digital Transformation Initiative',
    description:
      'A comprehensive initiative to modernize our technology stack and improve customer experience across all digital touchpoints.',
    confluenceUrl: 'https://confluence.example.com/pages/1',
    jiraUrl: 'https://jira.example.com/projects/DTI',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-10-20T15:30:00Z',
  },
  {
    id: '2',
    name: 'Cloud Migration & Optimization',
    description:
      'Migrate legacy on-premise systems to cloud infrastructure with focus on cost optimization and scalability.',
    confluenceUrl: 'https://confluence.example.com/pages/2',
    jiraUrl: 'https://jira.example.com/projects/CMO',
    createdAt: '2024-02-01T09:00:00Z',
    updatedAt: '2024-10-19T12:00:00Z',
  },
  {
    id: '3',
    name: 'Initiative Without Confluence Link',
    description:
      'This initiative does not have a Confluence URL to test optional field handling.',
    jiraUrl: 'https://jira.example.com/projects/NC',
    createdAt: '2024-03-10T08:00:00Z',
    updatedAt: '2024-10-18T10:00:00Z',
  },
  {
    id: '4',
    name: 'Special Characters Test: @#$%^&*()',
    description:
      'Testing special characters in name and description: <>{}[]|;:\'",.<>?/!@#$%^&*()_+-=',
    confluenceUrl: 'https://confluence.example.com/pages/4',
    jiraUrl: 'https://jira.example.com/projects/SC',
    createdAt: '2024-04-05T11:00:00Z',
    updatedAt: '2024-10-17T14:00:00Z',
  },
  {
    id: '5',
    name: 'Very Long Description Initiative',
    description:
      'This initiative has a very long description that exceeds 500 characters to test truncation logic. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Curabitur pretium tincidunt lacus.',
    confluenceUrl: 'https://confluence.example.com/pages/5',
    jiraUrl: 'https://jira.example.com/projects/VL',
    createdAt: '2024-05-20T13:00:00Z',
    updatedAt: '2024-10-16T16:00:00Z',
  },
  {
    id: '6',
    name: 'Security Compliance Program',
    description:
      'Implement comprehensive security controls and compliance frameworks across all systems.',
    confluenceUrl: 'https://confluence.example.com/pages/6',
    jiraUrl: 'https://jira.example.com/projects/SCP',
    createdAt: '2024-06-01T07:00:00Z',
    updatedAt: '2024-10-15T09:00:00Z',
  },
  {
    id: '7',
    name: 'Customer Experience Enhancement',
    description:
      'Improve customer satisfaction through enhanced UX/UI design and streamlined user journeys.',
    confluenceUrl: 'https://confluence.example.com/pages/7',
    jiraUrl: 'https://jira.example.com/projects/CXE',
    createdAt: '2024-07-10T10:00:00Z',
    updatedAt: '2024-10-14T11:00:00Z',
  },
  {
    id: '8',
    name: 'Data Analytics Platform',
    description:
      'Build enterprise-wide data analytics platform for business intelligence and reporting.',
    confluenceUrl: 'https://confluence.example.com/pages/8',
    jiraUrl: 'https://jira.example.com/projects/DAP',
    createdAt: '2024-08-05T12:00:00Z',
    updatedAt: '2024-10-13T13:00:00Z',
  },
  {
    id: '9',
    name: 'Mobile App Development',
    description:
      'Develop native mobile applications for iOS and Android platforms.',
    confluenceUrl: 'https://confluence.example.com/pages/9',
    jiraUrl: 'https://jira.example.com/projects/MAD',
    createdAt: '2024-09-01T14:00:00Z',
    updatedAt: '2024-10-12T15:00:00Z',
  },
  {
    id: '10',
    name: 'AI/ML Integration',
    description:
      'Integrate artificial intelligence and machine learning capabilities into core products.',
    confluenceUrl: 'https://confluence.example.com/pages/10',
    jiraUrl: 'https://jira.example.com/projects/AI',
    createdAt: '2024-09-15T16:00:00Z',
    updatedAt: '2024-10-11T17:00:00Z',
  },
];

/**
 * MSW handlers for mocking API requests in tests
 */
export const handlers = [
  // GET /initiative-resources - Success case
  http.get('*/initiative-resources', () => {
    return HttpResponse.json(mockInitiatives);
  }),
];

/**
 * Error handlers for testing error states
 */
export const errorHandlers = [
  // Network error
  http.get('*/initiative-resources', () => {
    return HttpResponse.error();
  }),
];

/**
 * Slow response handlers for testing loading states
 */
export const slowHandlers = [
  http.get('*/initiative-resources', async () => {
    await new Promise(resolve => setTimeout(resolve, 2000));
    return HttpResponse.json(mockInitiatives);
  }),
];

/**
 * 401 Unauthorized handler for testing auth error
 */
export const unauthorizedHandlers = [
  http.get('*/initiative-resources', () => {
    return new HttpResponse(null, { status: 401 });
  }),
];
