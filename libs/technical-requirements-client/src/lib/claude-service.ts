// Claude API Service for LLM interactions
import Anthropic from '@anthropic-ai/sdk';

export interface ClaudeConfig {
  apiKey?: string;
  model?: string;
  maxTokens?: number;
}

export interface ClaudeResponse {
  success: boolean;
  content?: string;
  error?: string;
}

export class ClaudeService {
  private anthropic: Anthropic;
  private model: string;
  private maxTokens: number;

  constructor(config: ClaudeConfig = {}) {
    const apiKey = config.apiKey || process.env['ANTHROPIC_API_KEY'];

    if (!apiKey) {
      throw new Error(
        'Claude API key is required. Set ANTHROPIC_API_KEY environment variable or pass apiKey in config.'
      );
    }

    this.anthropic = new Anthropic({
      apiKey,
    });

    this.model = config.model || 'claude-3-5-sonnet-20241022';
    this.maxTokens = config.maxTokens || 4000;
  }

  /**
   * Send a prompt to Claude and get a response
   */
  async sendPrompt(
    prompt: string,
    systemMessage?: string
  ): Promise<ClaudeResponse> {
    try {
      const messages: Anthropic.Messages.MessageParam[] = [
        {
          role: 'user',
          content: prompt,
        },
      ];

      const response = await this.anthropic.messages.create({
        model: this.model,
        max_tokens: this.maxTokens,
        messages,
        ...(systemMessage && { system: systemMessage }),
      });

      const content = response.content[0];
      if (content.type === 'text') {
        return {
          success: true,
          content: content.text,
        };
      } else {
        return {
          success: false,
          error: 'Unexpected response type from Claude API',
        };
      }
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  /**
   * Process technical requirements using Claude
   */
  async processRequirementsWithClaude(
    promptTemplate: string,
    context: Record<string, unknown>
  ): Promise<ClaudeResponse> {
    const systemMessage = `You are a technical architect specializing in healthcare software systems.
You help create comprehensive, actionable technical requirements documents.
Focus on practical, implementable specifications that follow healthcare standards like FHIR.
Be specific, detailed, and ensure all requirements are testable and measurable.`;

    // Replace template variables in the prompt
    let processedPrompt = promptTemplate;
    for (const [key, value] of Object.entries(context)) {
      const placeholder = `{${key}}`;
      processedPrompt = processedPrompt.replace(
        new RegExp(placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'),
        String(value)
      );
    }

    return this.sendPrompt(processedPrompt, systemMessage);
  }

  /**
   * Analyze technical requirements gaps using Claude
   */
  async analyzeRequirementsGaps(
    requirementDocument: string,
    analysisPrompt: string
  ): Promise<ClaudeResponse> {
    const systemMessage = `You are a technical requirements auditor with expertise in healthcare software.
Analyze technical requirements documents for completeness, clarity, and adherence to best practices.
Identify specific gaps, missing elements, and areas for improvement.
Provide actionable recommendations that improve implementation readiness.`;

    const fullPrompt = `${analysisPrompt}\n\n---\n\nRequirements Document to Analyze:\n${requirementDocument}`;

    return this.sendPrompt(fullPrompt, systemMessage);
  }

  /**
   * Compare multiple technical requirements using Claude
   */
  async compareRequirements(
    requirementDocuments: string[],
    comparisonPrompt: string
  ): Promise<ClaudeResponse> {
    const systemMessage = `You are a technical architect specializing in system integration and architectural consistency.
Compare technical requirements across multiple features to identify:
- Shared components and integration opportunities
- Architectural inconsistencies and conflicts
- Optimization opportunities for development efficiency
- Risk mitigation strategies for cross-feature dependencies`;

    const documentsSection = requirementDocuments
      .map((doc, index) => `## Document ${index + 1}\n${doc}`)
      .join('\n\n---\n\n');

    const fullPrompt = `${comparisonPrompt}\n\n---\n\nRequirements Documents:\n${documentsSection}`;

    return this.sendPrompt(fullPrompt, systemMessage);
  }

  /**
   * Generate technical requirements from basic input using Claude
   */
  async generateRequirements(
    featureName: string,
    businessContext: string,
    additionalContext?: Record<string, unknown>
  ): Promise<ClaudeResponse> {
    const systemMessage = `You are a senior technical architect with expertise in healthcare software systems.
Generate comprehensive, actionable technical requirements documents that follow industry best practices.
Focus on FHIR compliance, security, scalability, and maintainability.
Create detailed specifications that development teams can implement directly.`;

    const contextInfo = additionalContext
      ? Object.entries(additionalContext)
          .map(([key, value]) => `${key}: ${value}`)
          .join('\n')
      : '';

    const prompt = `Create comprehensive technical requirements for the healthcare feature "${featureName}".

Business Context: ${businessContext}

${contextInfo ? `Additional Context:\n${contextInfo}\n` : ''}

Generate a complete technical requirements document with the following sections:

## Metadata Table
Feature, Purpose, Target Release, Status, Technical Lead, Product Manager

## Problem & Solution Context
### Technical Problem Interpretation
- Business Problem: Technical interpretation of the business problem
- High-Level Technical Approach: Define high-level technical approach
- Key Technical Challenges: Identify key technical challenges
- Solution Architecture: Outline solution architecture

### Assumptions
- Focus on high-impact assumptions that affect technical design
- Include scope limitations and architectural constraints
- Limit to 1-2 critical assumptions maximum

## Security & Authentication
### OAuth2 Scopes Table
Use SMART on FHIR scope patterns:
- patient/Resource.read, user/Resource.write, system/Resource.*

### Role-based Access Controls Table
- Include User Role, Control Name, Data Resource, Access Level, Context Restrictions, Required Scope

## Service Dependencies & APIs
### Internal Service Dependencies Table
- Map each data need to FHIR endpoints
- Use actual FHIR REST API syntax (GET /fhir/Patient?name=Smith)

### External System Integrations Tables
- Outgoing and Incoming endpoints if applicable

### GraphQL Requirements Tables
- Required Queries and Mutations if applicable

## Healthcare Standards
### FHIR Resource Mapping Table
- Select appropriate FHIR resources
- Use Task for workflow modeling
- Assume US Core unless custom profile needed

## UI Technical Requirements
### Screen and Component Tables
- Focus on components requiring >1 day development
- Include data elements and user actions

## Performance & Scale
### Performance Targets, Load Projections, Data Retention, Growth Projections Tables
- Set realistic P50/P99 targets
- Use healthcare-specific retention guidelines

## Testing & Quality
### Test Scenarios in Gherkin format
- Happy path for each workflow
- Critical failure scenarios

### Production Smoke Tests Table
- 1-2 most critical workflows only

### Monitoring and Alerting Table
- Feature-specific metrics only

## Risks & Mitigations
### Technical Risks Table
- High/critical risks only
- Include Impact, Probability, Mitigation Strategy

## Open Questions & Requirements Validation
### Critical Architecture Questions Table
- Questions that significantly impact sizing or architecture decisions

Follow healthcare standards and focus on actionable, implementable requirements.`;

    return this.sendPrompt(prompt, systemMessage);
  }
}
