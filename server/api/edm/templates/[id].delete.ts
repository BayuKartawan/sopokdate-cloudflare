import { requireAuth, getWorkerUrl, proxyMutation } from "../../../utils/edm-proxy";

export default defineEventHandler(async (event) => {
  const { role, gtkId } = requireAuth(event);
  const id = getRouterParam(event, "id");

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: "ID override diperlukan" });
  }

  const workerUrl = getWorkerUrl();
  return await proxyMutation(`${workerUrl}/api/edm/templates/${id}`, "DELETE", role, gtkId);
});
