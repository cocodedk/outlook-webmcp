import { fileURLToPath } from 'node:url';

export const OUTLOOK_URL = 'https://outlook.cloud.microsoft/mail/';
export const ROUTE_GLOB = 'https://outlook.cloud.microsoft/**';
export const EXTENSION_DIR = fileURLToPath(new URL('../../', import.meta.url));
export const PROFILE_PREFIX = 'outlook-webmcp-proof-';
export const TOOLS_WAIT_MS = 15000;
export const POLL_MS = 200;
export const CHROMIUM_ARGS = ['--enable-features=WebMCP', `--disable-extensions-except=${EXTENSION_DIR}`, `--load-extension=${EXTENSION_DIR}`];
