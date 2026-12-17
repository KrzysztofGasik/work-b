export function ledgerBucket(officeDate: string): string {
  const date = new Date(officeDate + "T12:00:00Z");
  const offset = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - offset);
  return date.toISOString().slice(0, 10);
}
