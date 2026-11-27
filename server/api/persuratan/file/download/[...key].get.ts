// server/api/persuratan/file/download/[...key].get.ts
export default defineEventHandler(async (event) => {
  return handlePersuratanDownload(event);
});
