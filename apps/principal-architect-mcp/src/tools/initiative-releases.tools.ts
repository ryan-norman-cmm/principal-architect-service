import * as fs from 'fs';
import * as path from 'path';
import { apiClient } from '../utils/api-client.js';
import { logger } from '../utils/logger.js';
import { handleToolError } from '../utils/error-handler.js';

// Load the JSON schema from the schemas directory
const initiativeReleasesSchemaPath = path.resolve(
  __dirname,
  '../../../schemas/initiative-releases.schema.json'
);
const initiativeReleasesSchema = JSON.parse(
  fs.readFileSync(initiativeReleasesSchemaPath, 'utf8')
);

export const initiativeReleasesTools = [
  {
    name: 'create_initiative_release',
    description:
      'Create a value-delivery focused initiative release plan. Break down initiatives into sequenced, prioritized releases optimized for incremental value delivery. Required fields: metadata (initiative_name, initiative_id, total_releases, target_release), release_overview (summary_table, key_insights), releases (array of release objects). Each release must include: release_id (REL-XXX pattern), name, category (MVP/CONDITIONAL/DEFER), priority_score (0-10), value_summary, scope, validation.',
    inputSchema: initiativeReleasesSchema,
  },
  {
    name: 'list_initiative_releases',
    description:
      'Retrieve all initiative release plans. Returns list sorted by most recently updated first. No input parameters required. Use this to discover existing initiatives before creating or updating.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_initiative_release',
    description:
      'Retrieve a complete initiative release plan by ID. Returns full details including metadata, release overview with summary table and key insights, and all detailed release information. Required: id (UUID format from list or create response).',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description:
            'Initiative release UUID. Get from list_initiative_releases or returned from create_initiative_release.',
        },
      },
      required: ['id'],
    },
  },
];

interface ToolCallArgs {
  [key: string]: unknown;
}

export async function handleInitiativeReleasesToolCall(
  name: string,
  args: ToolCallArgs
) {
  try {
    logger.info(`Handling tool call: ${name}`);

    switch (name) {
      case 'create_initiative_release': {
        // Handle case where Claude Desktop wraps data in a "data" string field
        let payload = args;
        if ('data' in args && typeof args.data === 'string') {
          try {
            payload = JSON.parse(args.data as string);
            logger.info('Parsed stringified data from Claude Desktop');
          } catch {
            logger.warn('Failed to parse data field, using args as-is');
          }
        }

        const createResponse = await apiClient.post(
          '/initiative-releases',
          payload
        );
        logger.info('Initiative release created successfully');
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(createResponse.data, null, 2),
            },
          ],
        };
      }

      case 'list_initiative_releases': {
        const listResponse = await apiClient.get('/initiative-releases');
        logger.info(
          `Listed ${listResponse.data.length || 0} initiative releases`
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(listResponse.data, null, 2),
            },
          ],
        };
      }

      case 'get_initiative_release': {
        const { id } = args as { id: string };
        if (!id) {
          throw new Error('id parameter is required');
        }
        const getResponse = await apiClient.get(`/initiative-releases/${id}`);
        logger.info(`Retrieved initiative release: ${id}`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(getResponse.data, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error: unknown) {
    logger.error(`Error in ${name}:`, error);
    return handleToolError(error);
  }
}
