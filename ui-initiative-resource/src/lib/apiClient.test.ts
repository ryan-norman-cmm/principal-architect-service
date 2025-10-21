import { describe, it, expect, beforeEach, vi } from 'vitest';
import { apiClient } from './apiClient';
import { server } from '../test/setup';
import { http, HttpResponse } from 'msw';

describe('apiClient', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('should create axios instance with correct base URL', () => {
    // Base URL should be resolved to port 3001/api on current host
    expect(apiClient.defaults.baseURL).toBe('http://localhost:3001/api');
  });

  it('should have correct default headers', () => {
    expect(apiClient.defaults.headers['Content-Type']).toBe('application/json');
  });

  it('should have 30 second timeout', () => {
    expect(apiClient.defaults.timeout).toBe(30000);
  });

  describe('Request Interceptor', () => {
    it('should add Authorization header when JWT token exists', async () => {
      const token = 'test-jwt-token';
      localStorage.setItem('jwt_token', token);

      server.use(
        http.get('*/test-auth', ({ request }) => {
          const authHeader = request.headers.get('authorization');
          return HttpResponse.json({ authHeader });
        })
      );

      const response = await apiClient.get('/test-auth');
      expect(response.data.authHeader).toBe(`Bearer ${token}`);
    });

    it('should not add Authorization header when no token exists', async () => {
      server.use(
        http.get('*/test-no-auth', ({ request }) => {
          const authHeader = request.headers.get('authorization');
          return HttpResponse.json({ authHeader });
        })
      );

      const response = await apiClient.get('/test-no-auth');
      expect(response.data.authHeader).toBeNull();
    });
  });

  describe('Response Interceptor', () => {
    it('should pass through successful responses', async () => {
      server.use(
        http.get('*/test-success', () => {
          return HttpResponse.json({ success: true });
        })
      );

      const response = await apiClient.get('/test-success');
      expect(response.data).toEqual({ success: true });
    });

    it('should handle 401 errors by clearing token and redirecting', async () => {
      localStorage.setItem('jwt_token', 'invalid-token');
      const originalLocation = window.location.href;

      // Mock window.location.href setter
      delete (window as any).location;
      window.location = { href: originalLocation } as any;
      const locationSpy = vi.spyOn(window.location, 'href', 'set');

      server.use(
        http.get('*/test-unauthorized', () => {
          return new HttpResponse(null, { status: 401 });
        })
      );

      try {
        await apiClient.get('/test-unauthorized');
      } catch {
        // Expected to throw
      }

      expect(localStorage.getItem('jwt_token')).toBeNull();
      expect(locationSpy).toHaveBeenCalledWith('/login');
    });

    it('should pass through other error statuses', async () => {
      server.use(
        http.get('*/test-500', () => {
          return new HttpResponse(null, { status: 500 });
        })
      );

      await expect(apiClient.get('/test-500')).rejects.toThrow();
    });
  });
});
