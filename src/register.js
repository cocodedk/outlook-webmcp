import { composeDraftTool } from './tools/compose.js';
import { describeTool } from './tools/describe.js';
import { listFoldersTool, openFolderTool } from './tools/folders.js';
import { listMessagesTool, readMessageTool } from './tools/messages.js';
import { searchTool } from './tools/search.js';

export const TOOLS = [describeTool, listFoldersTool, openFolderTool, listMessagesTool, readMessageTool, searchTool, composeDraftTool];

// Silent no-op when the WebMCP flag is off. One refused tool never takes the others with it.
export async function registerTools(registry, signal) {
  if (!registry || typeof registry.registerTool !== 'function') return [];
  const results = await Promise.all(
    TOOLS.map((tool) =>
      Promise.resolve()
        .then(() => registry.registerTool(tool, { signal }))
        .then(() => tool.name, () => null),
    ),
  );
  return results.filter(Boolean);
}
