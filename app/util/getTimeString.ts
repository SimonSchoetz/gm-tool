// A string that is no date comes out as the text "Invalid Date" rather than throwing, as in `getDateString`.
export const getTimeString = (dateString: string): string =>
  new Date(dateString).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
