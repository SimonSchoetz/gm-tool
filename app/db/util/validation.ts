export const assertValidId = (id: string, entityName: string): void => {
  // The string check comes before `.trim()`, so a value of another type is rejected here rather than failing on a missing method.
  if (!id || typeof id !== 'string' || id.trim() === '') {
    throw new Error(`Valid ${entityName} ID is required`);
  }
};

export const assertHasUpdateFields = (data: Record<string, unknown>): void => {
  const hasFields = Object.values(data).some((value) => value !== undefined);
  if (!hasFields) {
    throw new Error('At least one field must be provided for update');
  }
};
