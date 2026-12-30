import { describe, it, expect } from 'vitest';
import {
  findInputClassHits,
  inputPropertiesOf,
  passedClassesOf,
} from '../input-class-check-find.ts';

const INPUT_CSS = `.input {
  width: 100%;
  font-size: 1rem;
  font-family: inherit;
  border: none;
  background-color: transparent;
  padding: 0;

  &::placeholder { cursor: text; }
  &:focus { color: red; }
}
.input--framed { line-height: normal; }`;

const reported = (css: string) =>
  findInputClassHits(
    css,
    new Set(['name-field']),
    inputPropertiesOf(INPUT_CSS),
  ).map(({ selector, property }) => `${selector} ${property}`);

describe('properties of a passed class', () => {
  it('reports a property Input.css sets in any state, also through a shorthand, a longhand or a modifier', () => {
    const css = `.name-field {
      color: blue;
      background: none;
      padding-inline: 1px;
      font: inherit;
      line-height: 1;
    }`;

    expect(reported(css)).toEqual([
      '.name-field color',
      '.name-field background',
      '.name-field padding-inline',
      '.name-field font',
      '.name-field line-height',
    ]);
  });

  it('accepts font-size, width and what Input.css does not set', () => {
    const css = `.name-field {
      font-size: 2rem;
      width: 50%;
      flex: 1;
      text-align: center;
      font-weight: bold;
      background-image: none;
      border-radius: 1px;
    }`;

    expect(reported(css)).toEqual([]);
  });

  it('finds the class in nested, listed and media rules', () => {
    const css = `.row {
      & .name-field, .other {
        @media (width > 1px) {
          &:hover { color: blue; }
        }
      }
      &--loaded .name-field { color: blue; }
    }`;

    expect(reported(css)).toEqual([
      '.row .name-field:hover color',
      '.row--loaded .name-field color',
    ]);
  });

  it('compares the placeholder with the placeholder, and leaves out every element that is not the field', () => {
    const css = `.name-field::placeholder { color: blue; cursor: help; }
      .name-field::selection { color: blue; }
      .name-field .icon { color: blue; }
      .icon:not(.name-field) { color: blue; }
      label.name-field { color: blue; }`;

    expect(reported(css)).toEqual(['.name-field::placeholder cursor']);
  });
});

describe('passed classes', () => {
  it('reads each literal a className can hold, of the two field components only', () => {
    const source = `const A = () => <>
      <Input className='one two' />
      <SyncedInput className={cn('three', on && 'four', on ? 'five' : null)} />
      <DateInput className='other' />
    </>;`;

    expect(passedClassesOf('A.tsx', source)).toEqual({
      classes: ['one', 'two', 'three', 'four', 'five'],
      unreadable: [],
    });
  });

  it('names the place of a class only known at run time instead of passing over it', () => {
    const source = `const A = () => <Input className={cn('one', look)} />;`;

    expect(passedClassesOf('A.tsx', source)).toEqual({
      classes: [],
      unreadable: [{ line: 1, column: 34 }],
    });
  });
});
