import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/swiggy-campus-connect',
  allowInMemoryDb: process.env.ALLOW_IN_MEMORY_DB !== 'false',
  jwtSecret: process.env.JWT_SECRET || 'dev_campus_connect_secret_change_in_prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  openAiApiKey: process.env.OPENAI_API_KEY || '',
  openAiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  swiggyMcp: {
    enabled: process.env.SWIGGY_MCP_ENABLED === 'true',
    serverUrl: process.env.SWIGGY_MCP_SERVER_URL || 'https://mcp.swiggy.com/food',
    authUrl: process.env.SWIGGY_MCP_AUTH_URL || 'https://mcp.swiggy.com/auth/authorize',
    tokenUrl: process.env.SWIGGY_MCP_TOKEN_URL || 'https://mcp.swiggy.com/auth/token',
    clientId: process.env.SWIGGY_MCP_CLIENT_ID || '',
    redirectUri:
      process.env.SWIGGY_MCP_REDIRECT_URI || 'http://localhost:5000/api/mcp/callback',
  },
};
