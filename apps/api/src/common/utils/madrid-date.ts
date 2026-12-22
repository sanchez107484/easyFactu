const madridDateFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Madrid',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Calendar date in Spain as YYYY-MM-DD (the server runs in UTC). */
export function madridDate(instant: Date): string {
  return madridDateFormat.format(instant);
}

/** Calendar month in Spain as YYYY-MM. */
export function madridMonth(instant: Date): string {
  return madridDate(instant).slice(0, 7);
}

/** Calendar year in Spain. */
export function madridYear(instant: Date): number {
  return Number(madridDate(instant).slice(0, 4));
}

/** Today in Spain as a UTC-midnight Date, ready to be stored in a `@db.Date` column. */
export function madridToday(): Date {
  return new Date(madridDate(new Date()));
}
