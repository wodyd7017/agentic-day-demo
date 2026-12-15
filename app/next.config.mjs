import devcontainer from '../.devcontainer/devcontainer.json' with { type: 'json' };

const nextConfig = {
  agentRules: false,
  experimental: {
    agentFeedback: false,
    agentUpgrade: false,
    ...(process.env.CODESPACES === 'true' && {
      serverActions: { allowedOrigins: [`localhost:${devcontainer.forwardPorts[0]}`] },
    }),
  },
  reactStrictMode: true,
  transpilePackages: ['@repo/ui'],
  serverExternalPackages: ['@github/copilot-sdk'],
};

export default nextConfig;
