import { requireAuth, getWorkerUrl, proxyMutation } from "../../../utils/edm-proxy";

export default defineEventHandler(async (event) => {
  const { role, gtkId } = requireAuth(event);
  const id = getRouterParam(event, "id");
  const body = await readBody(event);

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: "ID file diperlukan" });
  }

  const workerUrl = getWorkerUrl();
  return await proxyMutation(`${workerUrl}/api/edm/bukti/${id}`, "PATCH", role, gtkId, body);
});
