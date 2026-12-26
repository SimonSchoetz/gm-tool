export const getNoticeTitle = (
  failedCount: number,
  pickedTotal: number,
): string =>
  `${failedCount} of ${pickedTotal} ${pickedTotal === 1 ? 'file' : 'files'} ${failedCount === 1 ? 'was' : 'were'} not added`;
