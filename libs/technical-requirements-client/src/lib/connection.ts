// Connection management for MCP client

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import type { ConnectionConfig } from './types';

export class MCPConnection {
  private client: Client | null = null;
  private transport: StdioClientTransport | null = null;
  private config: ConnectionConfig;

  constructor(config: ConnectionConfig = {}) {
    this.config = {
      command: 'npx',
      args: ['nx', 'serve', 'technical-requirements-mcp'],
      timeout: 30000,
      ...config,
    };
  }

  async connect(): Promise<void> {
    if (this.client) {
      return; // Already connected
    }

    try {
      // Create transport - always spawn a new process
      // The MCP SDK's StdioClientTransport doesn't support existing subprocesses
      this.transport = new StdioClientTransport({
        command: this.config.command as string,
        args: this.config.args as string[],
        env: this.config.env,
      });

      // Create client
      this.client = new Client(
        {
          name: 'technical-requirements-client',
          version: '1.0.0',
        },
        {
          capabilities: {},
        }
      );

      // Connect
      await this.client.connect(this.transport);

      // Set timeout if specified
      if (this.config.timeout) {
        setTimeout(() => {
          if (
            this.client &&
            !(this.client as unknown as { closed: boolean }).closed
          ) {
            this.disconnect();
          }
        }, this.config.timeout);
      }
    } catch (error) {
      this.cleanup();
      throw new Error(
        `Failed to connect to MCP server: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      );
    }
  }

  async disconnect(): Promise<void> {
    try {
      if (
        this.client &&
        !(this.client as unknown as { closed: boolean }).closed
      ) {
        await this.client.close();
      }
    } catch (error) {
      // Log error but don't throw, as disconnect should be forgiving
      // eslint-disable-next-line no-console
      console.warn('Error during disconnect:', error);
    } finally {
      this.cleanup();
    }
  }

  private cleanup(): void {
    this.client = null;
    this.transport = null;
  }

  get isConnected(): boolean {
    return (
      this.client !== null &&
      !(this.client as unknown as { closed: boolean }).closed
    );
  }

  get mcpClient(): Client {
    if (
      !this.client ||
      (this.client as unknown as { closed: boolean }).closed
    ) {
      throw new Error('Not connected to MCP server. Call connect() first.');
    }
    return this.client;
  }

  async ensureConnected(): Promise<void> {
    if (!this.isConnected) {
      await this.connect();
    }
  }

  async withConnection<T>(
    operation: (client: Client) => Promise<T>
  ): Promise<T> {
    await this.ensureConnected();
    try {
      return await operation(this.mcpClient);
    } catch (error) {
      // If connection error, clean up and re-throw
      if ((this.client as unknown as { closed: boolean })?.closed) {
        this.cleanup();
      }
      throw error;
    }
  }
}
