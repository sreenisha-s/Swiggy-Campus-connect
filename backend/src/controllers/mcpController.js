import { swiggyMcpClient } from '../services/swiggyMcpClient.js';
import { env } from '../config/env.js';

export const getMcpStatus = (_req, res) => {
  res.json({
    success: true,
    mcp: swiggyMcpClient.getStatus(),
  });
};

export const startMcpAuth = (_req, res) => {
  try {
    const { authorizeUrl, state } = swiggyMcpClient.createAuthorizationRequest();
    res.json({
      success: true,
      authorizeUrl,
      state,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
      docsUrl: 'https://mcp.swiggy.com/builders/docs/',
    });
  }
};

export const handleMcpCallback = async (req, res) => {
  try {
    const { code, state, error } = req.query;
    if (error) {
      return res.redirect(`${env.clientUrl}/profile?mcp_error=${encodeURIComponent(String(error))}`);
    }
    if (!code || !state) {
      return res.status(400).json({ success: false, message: 'Missing OAuth code or state.' });
    }

    await swiggyMcpClient.exchangeCodeForToken(String(code), String(state));
    res.redirect(`${env.clientUrl}/profile?mcp_connected=true`);
  } catch (err) {
    res.redirect(`${env.clientUrl}/profile?mcp_error=${encodeURIComponent(err.message)}`);
  }
};

export const disconnectMcp = (_req, res) => {
  const status = swiggyMcpClient.disconnect();
  res.json({
    success: true,
    message: 'Disconnected Swiggy MCP session. Reverted to Demo Adapter.',
    mcp: status,
  });
};
