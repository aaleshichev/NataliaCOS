export function getValidGaMeasurementId(value: string | undefined): string | null {
  const candidate = value?.trim().toUpperCase();
  return candidate && /^G-[A-Z0-9]{6,20}$/.test(candidate) ? candidate : null;
}

export function getValidMetaPixelId(value: string | undefined): string | null {
  const candidate = value?.trim();
  return candidate && /^\d{5,25}$/.test(candidate) ? candidate : null;
}
