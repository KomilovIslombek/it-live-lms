export function toFormData(values: Record<string, unknown>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined || value === null || value === "") continue;
    if (Array.isArray(value)) value.forEach((file) => data.append(key, file));
    else if (value instanceof File) data.append(key, value);
    else data.append(key, String(value));
  }
  return data;
}
