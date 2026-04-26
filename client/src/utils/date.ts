export function formatDate(value: string) {
  return new Date(value).toLocaleDateString();
}

export function formatTime(value: string) {
  const date = new Date(value);
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}
