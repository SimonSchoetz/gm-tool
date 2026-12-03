// A string that is no date comes out as the text "Invalid Date" rather than throwing, so one bad stored date breaks no screen.
export const getDateString = (dateString: string): string => {
  const date = new Date(dateString);

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};
