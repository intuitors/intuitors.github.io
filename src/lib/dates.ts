export function localDate(isoOrDate: string | Date): string {
  const date = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function studyStreak(activityDates: readonly string[], today: string): { count: number; studiedToday: boolean } {
  const unique = [...new Set(activityDates)].sort();
  if (unique.length === 0) return { count: 0, studiedToday: false };
  const studiedToday = unique.includes(today);
  const cursor = new Date(`${studiedToday ? today : unique[unique.length - 1]}T12:00:00`);
  const end = localDate(cursor);
  if (!studiedToday) {
    const yesterday = new Date(`${today}T12:00:00`);
    yesterday.setDate(yesterday.getDate() - 1);
    if (end !== localDate(yesterday)) return { count: 0, studiedToday: false };
  }
  let count = 0;
  const set = new Set(unique);
  while (set.has(localDate(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return { count, studiedToday };
}

export function addMinutes(iso: string, minutes: number): string {
  return new Date(new Date(iso).getTime() + minutes * 60 * 1000).toISOString();
}
