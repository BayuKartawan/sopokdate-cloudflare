import { requireAuth, getWorkerUrl, proxyFormData } from "../../../utils/edm-proxy";

export default defineEventHandler(async (event) => {
  const { role, gtkId } = requireAuth(event);
  const workerUrl = getWorkerUrl();
  return await proxyFormData(`${workerUrl}/api/edm/juknis/upload`, event, role, gtkId);
});
