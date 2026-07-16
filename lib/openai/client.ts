import OpenAI, { AzureOpenAI } from 'openai';
import { getWSO2Token } from '@/lib/ai';

const MIN_JSON_SCHEMA_AZURE_API_VERSION = '2024-08-01-preview';

function ensureMinAzureApiVersion(version: string): string {
  const dateMatch = version.match(/^(\d{4}-\d{2}-\d{2})/);
  const minDateMatch = MIN_JSON_SCHEMA_AZURE_API_VERSION.match(/^(\d{4}-\d{2}-\d{2})/);

  if (!dateMatch || !minDateMatch) {
    return MIN_JSON_SCHEMA_AZURE_API_VERSION;
  }

  return dateMatch[1] < minDateMatch[1]
    ? MIN_JSON_SCHEMA_AZURE_API_VERSION
    : version;
}

/**
 * Build an OpenAI-compatible client based on AI_PROVIDER.
 * - openai: uses OPENAI_API_KEY
 * - azureopenai: uses AZURE_OPENAI_API_KEY + AZURE_OPENAI_ENDPOINT
 * - azureopenai_wso2: uses WSO2 bearer token + AZURE_OPENAI_ENDPOINT
 */
export async function getOpenAIClient(): Promise<OpenAI> {
  const provider = process.env.AI_PROVIDER || 'openai';

  if (provider === 'openai') {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is required when AI_PROVIDER=openai');
    }

    return new OpenAI({ apiKey });
  }

  if (provider !== 'azureopenai' && provider !== 'azureopenai_wso2') {
    throw new Error(
      `Invalid AI_PROVIDER: "${provider}". Must be "openai", "azureopenai", or "azureopenai_wso2".`
    );
  }

  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const deploymentEnv = process.env.AZURE_OPENAI_CHAT_DEPLOYMENT;
  const apiKey =
    provider === 'azureopenai_wso2'
      ? await getWSO2Token()
      : process.env.AZURE_OPENAI_API_KEY;

  if (!endpoint) {
    throw new Error(`AZURE_OPENAI_ENDPOINT is required when AI_PROVIDER=${provider}`);
  }
  if (!apiKey) {
    throw new Error(
      provider === 'azureopenai_wso2'
        ? 'WSO2 bearer token could not be obtained for AI_PROVIDER=azureopenai_wso2'
        : 'AZURE_OPENAI_API_KEY is required when AI_PROVIDER=azureopenai'
    );
  }

  const url = new URL(endpoint);
  const configuredApiVersion =
    process.env.AZURE_OPENAI_API_VERSION ||
    url.searchParams.get('api-version') ||
    MIN_JSON_SCHEMA_AZURE_API_VERSION;
  const apiVersion = ensureMinAzureApiVersion(configuredApiVersion);

  const deploymentFromEndpoint =
    url.pathname.split('/openai/deployments/')[1]?.split('/')[0] || undefined;
  const resolvedDeployment = deploymentFromEndpoint || deploymentEnv;

  if (!resolvedDeployment) {
    throw new Error(
      `AZURE_OPENAI_CHAT_DEPLOYMENT is required when deployment is not present in AZURE_OPENAI_ENDPOINT (AI_PROVIDER=${provider})`
    );
  }

  if (provider === 'azureopenai_wso2') {
    const rawPrefix = url.pathname.includes('/openai/deployments')
      ? url.pathname.split('/openai/deployments')[0]
      : '';
    const gatewayPrefix = rawPrefix.endsWith('/') ? rawPrefix.slice(0, -1) : rawPrefix;
    const baseURL = `${url.protocol}//${url.host}${gatewayPrefix}/openai/deployments/${resolvedDeployment}`;

    return new OpenAI({
      apiKey,
      baseURL,
      defaultQuery: {
        'api-version': apiVersion,
      },
      defaultHeaders: {
        Authorization: `Bearer ${apiKey}`,
      },
    });
  }

  return new AzureOpenAI({
    apiKey,
    endpoint: `${url.protocol}//${url.host}`,
    apiVersion,
    deployment: resolvedDeployment,
  });
}
