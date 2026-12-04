import { describe, expect, it } from 'vitest';
import { writeIconLevel } from '../writeIconLevel';

describe('writeIconLevel', () => {
  it('publishes the level under the property the icon names', () => {
    const element = document.createElement('button');

    writeIconLevel(element, '--clickable-icon-level', 0.5);

    expect(element.style.getPropertyValue('--clickable-icon-level')).toBe(
      '0.500',
    );
  });

  it('takes the property away once the cursor is out of reach, restoring the resting colour', () => {
    const element = document.createElement('button');
    writeIconLevel(element, '--clickable-icon-level', 0.5);

    writeIconLevel(element, '--clickable-icon-level', 0);

    expect(element.style.getPropertyValue('--clickable-icon-level')).toBe('');
  });
});
