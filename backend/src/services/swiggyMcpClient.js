import crypto from 'crypto';
import { env } from '../config/env.js';

/**
 * Server-side Swiggy Food MCP Client
 * Follows official Swiggy MCP documentation: https://mcp.swiggy.com/builders/docs/
 * - Uses OAuth 2.1 with PKCE (S256)
 * - Stores tokens strictly in server memory (never exposed to React)
 * - Discovers available tools dynamically via MCP JSON-RPC `tools/list`
 */

const pkceStore = new Map();
let activeTokenSession = {
  accessToken: null,
  tokenType: 'Bearer',
  expiresAt: null,
  connectedAt: null,
  discoveredTools: [],
};

const base64UrlEncode = (buffer) =>
  buffer
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

export const swiggyMcpClient = {
  isConfigured() {
    return Boolean(env.swiggyMcp.enabled && env.swiggyMcp.clientId);
  },

  isAuthenticated() {
    if (!activeTokenSession.accessToken) return false;
    if (activeTokenSession.expiresAt && Date.now() >= activeTokenSession.expiresAt) {
      return false;
    }
    return true;
  },

  getStatus() {
    return {
      enabled: env.swiggyMcp.enabled,
      configured: this.isConfigured(),
      authenticated: this.isAuthenticated(),
      serverUrl: env.swiggyMcp.serverUrl,
      docsUrl: 'https://mcp.swiggy.com/builders/docs/',
      mode: this.isConfigured() && this.isAuthenticated() ? 'swiggy-mcp' : 'demo-adapter',
      discoveredToolsCount: activeTokenSession.discoveredTools.length,
      discoveredTools: activeTokenSession.discoveredTools.map((t) => ({
        name: t.name,
        description: t.description || '',
      })),
      connectedAt: activeTokenSession.connectedAt,
    };
  },

  createAuthorizationRequest() {
    if (!this.isConfigured()) {
      throw new Error(
        'Swiggy MCP is not configured. Set SWIGGY_MCP_ENABLED=true and SWIGGY_MCP_CLIENT_ID in backend/.env.'
      );
    }

    const codeVerifier = base64UrlEncode(crypto.randomBytes(32));
    const codeChallenge = base64UrlEncode(
      crypto.createHash('sha256').update(codeVerifier).digest()
    );
    const state = base64UrlEncode(crypto.randomBytes(16));

    pkceStore.set(state, {
      codeVerifier,
      createdAt: Date.now(),
    });

    const params = new URLSearchParams({
      response_type: 'code',
      client_id: env.swiggyMcp.clientId,
      redirect_uri: env.swiggyMcp.redirectUri,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
      state,
    });

    return {
      authorizeUrl: `${env.swiggyMcp.authUrl}?${params.toString()}`,
      state,
    };
  },

  async exchangeCodeForToken(code, state) {
    const pkce = pkceStore.get(state);
    if (!pkce) {
      throw new Error('Invalid or expired OAuth state parameter.');
    }
    pkceStore.delete(state);

    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: env.swiggyMcp.redirectUri,
      client_id: env.swiggyMcp.clientId,
      code_verifier: pkce.codeVerifier,
    });

    const response = await fetch(env.swiggyMcp.tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Swiggy MCP token exchange failed (${response.status}): ${errText}`);
    }

    const data = await response.json();
    activeTokenSession = {
      accessToken: data.access_token,
      tokenType: data.token_type || 'Bearer',
      expiresAt: data.expires_in ? Date.now() + data.expires_in * 1000 : null,
      connectedAt: new Date().toISOString(),
      discoveredTools: [],
    };

    // Attempt standard MCP tool discovery after authentication
    await this.discoverTools().catch(() => []);
    return this.getStatus();
  },

  async rpcCall(method, params = {}) {
    if (!this.isAuthenticated()) {
      throw new Error('Swiggy MCP is not authenticated.');
    }

    const payload = {
      jsonrpc: '2.0',
      id: crypto.randomUUID(),
      method,
      params,
    };

    const response = await fetch(env.swiggyMcp.serverUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `${activeTokenSession.tokenType} ${activeTokenSession.accessToken}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Swiggy MCP RPC failed with status ${response.status}`);
    }

    const result = await response.json();
    if (result.error) {
      throw new Error(result.error.message || 'Swiggy MCP JSON-RPC error');
    }

    return result.result;
  },

  async discoverTools() {
    const result = await this.rpcCall('tools/list', {});
    activeTokenSession.discoveredTools = Array.isArray(result?.tools) ? result.tools : [];
    return activeTokenSession.discoveredTools;
  },

  async callDiscoveredTool(toolName, args = {}) {
    const exists = activeTokenSession.discoveredTools.some((t) => t.name === toolName);
    if (!exists) {
      throw new Error(`Tool "${toolName}" was not found in discovered Swiggy MCP tools.`);
    }
    return this.rpcCall('tools/call', { name: toolName, arguments: args });
  },

  disconnect() {
    activeTokenSession = {
      accessToken: null,
      tokenType: 'Bearer',
      expiresAt: null,
      connectedAt: null,
      discoveredTools: [],
    };
    return this.getStatus();
  },
};
