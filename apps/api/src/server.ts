export interface ApiServerConfig {
  name: string;
  port: number;
}

export const defaultApiServerConfig: ApiServerConfig = {
  name: "api",
  port: 3000
};

export function createApiServerBanner(
  config: ApiServerConfig = defaultApiServerConfig
): string {
  return `${config.name} scaffold ready on port ${config.port}`;
}

