export function formatDate(date: Date, lang: string): string {
  return new Intl.DateTimeFormat(lang === 'mr' ? 'mr-IN' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}
