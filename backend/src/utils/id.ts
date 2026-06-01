export function parsePositiveId(value: unknown): number | null {
  if (Array.isArray(value) || value === "") {
    return null;
  }

  const parsedId = Number(value);

  if (!Number.isInteger(parsedId) || parsedId < 1) {
    return null;
  }

  return parsedId;
}
