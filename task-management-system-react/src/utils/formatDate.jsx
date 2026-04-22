export function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-MY", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export const formatDisplayDateTime = (dateString) => {
  const rawDate = dateString.replace('Z', '');

  const date = new Date(rawDate);

  return date.toLocaleString('en-MY', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
  });
};