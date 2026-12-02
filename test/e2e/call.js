// Runs inside the page: Chrome 156+ takes an object, 153 a JSON string.
export async function callTool(page, name, input) {
  return page.evaluate(
    async ({ toolName, args }) => {
      const tool = (await document.modelContext.getTools()).find((t) => t.name === toolName);
      let raw;
      try {
        raw = await document.modelContext.executeTool(tool, args);
      } catch (error) {
        if (!(error instanceof TypeError)) throw error;
        raw = await document.modelContext.executeTool(tool, JSON.stringify(args));
      }
      return JSON.parse(raw);
    },
    { toolName: name, args: input },
  );
}

export const listedNames = (page) =>
  page.evaluate(async () => (document.modelContext ? (await document.modelContext.getTools()).map((t) => t.name) : []));
