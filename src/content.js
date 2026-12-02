import { registerTools } from './register.js';

const controller = new AbortController();
addEventListener('pagehide', (event) => {
  if (!event.persisted) controller.abort();
});
registerTools(document.modelContext, controller.signal);
