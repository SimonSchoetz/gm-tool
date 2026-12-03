import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { renderCell } from '../renderCell';

vi.mock('../../components/CoverCell/CoverCell', () => ({
  CoverCell: ({ imageId }: { imageId: string | null }) => (
    <div data-testid='cover-cell' data-image-id={imageId ?? ''} />
  ),
}));

describe('renderCell', () => {
  it("hands the row's own image to the cover cell", () => {
    const node = renderCell('image_id', { image_id: 'img-123' }, null);
    const { getByTestId } = render(<>{node}</>);

    expect(getByTestId('cover-cell')).toHaveAttribute(
      'data-image-id',
      'img-123',
    );
  });

  it.each([
    { stored: 'Elara', shown: 'Elara' },
    { stored: 5, shown: '5' },
  ])(
    'shows the stored value $stored, so a list cell is not blank',
    ({ stored, shown }) => {
      expect(renderCell('name', { name: stored }, null)).toBe(shown);
    },
  );
});
