import { getShortenedDeviceId } from './getShortenedDeviceId';

export const getDeviceDisplayName = (
  name: string | null,
  deviceId: string,
): string =>
  name === null || name === '' ? getShortenedDeviceId(deviceId) : name;
