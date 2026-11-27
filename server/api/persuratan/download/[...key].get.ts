// server/api/persuratan/download/[...key].get.ts
export default defineEventHandler(async (event) => {
  return handlePersuratanDownload(event);
});
