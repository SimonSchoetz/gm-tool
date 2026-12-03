import { describe, it, expect } from 'vitest';
import { assertValidId, assertHasUpdateFields } from '../validation';

describe('assertValidId', () => {
  it('rejects an empty id', () => {
    expect(() => {
      assertValidId('', 'Adventure');
    }).toThrow();
  });

  it('rejects an id of whitespace only', () => {
    expect(() => {
      assertValidId('   ', 'Session');
    }).toThrow();
  });

  it('should not throw when id is a valid non-empty string', () => {
    expect(() => {
      assertValidId('test-id', 'NPC');
    }).not.toThrow();
  });
});

describe('assertHasUpdateFields', () => {
  it.each([{}, { name: undefined, description: undefined }])(
    'rejects an update that sets nothing: %o',
    (data) => {
      expect(() => {
        assertHasUpdateFields(data);
      }).toThrow();
    },
  );

  it('should not throw when at least one value is defined', () => {
    expect(() => {
      assertHasUpdateFields({ name: 'New Name' });
    }).not.toThrow();
  });

  it('should not throw when the only value is null, which clears a field', () => {
    expect(() => {
      assertHasUpdateFields({ name: null });
    }).not.toThrow();
  });
});
