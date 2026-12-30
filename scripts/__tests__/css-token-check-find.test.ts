import { describe, it, expect } from 'vitest';
import {
  buildTokenIndex,
  findDeclaredPrefixHits,
  findPrefixHits,
  findRawValueHits,
  isComponentSource,
  tokenNamesOf,
} from '../css-token-check-find.ts';

const VARIABLES = `:root {
  --color-primary: rgb(57, 156, 187);
  --color-primary-muted: alpha(from var(--color-primary) / 0.5);
  --color-text: var(--color-primary);
}`;

const index = buildTokenIndex([VARIABLES]);

describe('colour comparison', () => {
  it.each([
    '#399cbb',
    '#399CBB',
    '#399cbbff',
    'rgb(57, 156, 187)',
    'rgba(57,156,187,1)',
    'rgb(57 156 187)',
    'rgb(57 156 187 / 100%)',
  ])('reports %s as equal to the primary colour', (raw) => {
    const [hit] = findRawValueHits(`.a { color: ${raw}; }`, index);
    expect(hit.value).toBe(raw);
    expect(hit.tokens).toEqual(['--color-primary', '--color-text']);
  });

  it('reports a see-through value as equal to the token written with alpha(from …), which it would otherwise drop', () => {
    const [hit] = findRawValueHits(
      '.a { color: rgba(57, 156, 187, 0.5); }',
      index,
    );

    expect(hit.tokens).toEqual(['--color-primary-muted']);
  });
});

describe('component prefix', () => {
  const SCREEN = 'app/src/screens/session/SessionScreen.tsx';
  const VIEW_FOLDER = 'app/src/screens/session/components';
  const componentFiles = [
    SCREEN,
    `${VIEW_FOLDER}/HoloFXView/HoloFXView.tsx`,
    `${VIEW_FOLDER}/SiblingHeader.tsx`,
  ];
  const reportedNames = (css: string) =>
    findPrefixHits(
      css,
      `${VIEW_FOLDER}/HoloFXView/HoloFXView.css`,
      componentFiles,
      tokenNamesOf([VARIABLES]),
    ).map((hit) => hit.name);

  it('reports a read and a declaration without the prefix, and a sibling component’s prefix', () => {
    const css = `.a {
      --width: 1px;
      width: calc(var(--rt-height) + var(--sibling-header-height));
    }`;

    expect(reportedNames(css)).toEqual([
      '--width',
      '--rt-height',
      '--sibling-header-height',
    ]);
  });

  it('accepts the prefix of the component and of one above it, a token and a scroll-edge-fade inset, and still reports what follows them', () => {
    const css = `.a {
      --holo-fx-view-width: 1px;
      width: var(--rt-holo-fx-view-width);
      height: var(--session-screen-height);
      color: var(--color-primary);
      margin: var(--scroll-edge-fade-inset-top);
      anchor-name: --anchor;
      top: var(--top);
    }`;

    expect(reportedNames(css)).toEqual(['--top']);
  });

  it('reports a component that redeclares a design token', () => {
    expect(reportedNames('.a { --color-primary: red; }')).toEqual([
      '--color-primary',
    ]);
  });
});

describe('component prefix in a component file', () => {
  const FOLDER = 'app/src/components/HoloImg';
  const componentFiles = [`${FOLDER}/HoloImg.tsx`];
  const reportedNames = (source: string, file = componentFiles[0]) =>
    findDeclaredPrefixHits(source, file, componentFiles).map((hit) => hit.name);

  it('reports a style key and a setProperty name without the prefix, design tokens included, and accepts the prefixed ones', () => {
    const source = `const A = () => {
      element?.style.setProperty('--tilt', '1');
      element.style.setProperty('--rt-holo-img-tilt', '1');
      return <img style={{ '--width': 1, ['--color-primary']: 2, '--holo-img-width': 3, ...(on && { '--rt-height': 4 }) }} />;
    };`;

    expect(reportedNames(source)).toEqual([
      '--tilt',
      '--width',
      '--color-primary',
      '--rt-height',
    ]);
  });

  it('reads a name through a type cast and in both branches of a condition', () => {
    const source = `const style = { ['--width' as string]: 1 };
      element.style.setProperty(on ? '--a' : '--b', '1');`;

    expect(reportedNames(source)).toEqual(['--width', '--a', '--b']);
  });

  it('leaves out a name that is only read, compared or commented', () => {
    const source = `// '--width': 1
      const color = style.getPropertyValue('--width');
      const name = on ? '--width' : '--height';`;

    expect(reportedNames(source)).toEqual([]);
  });

  it('takes the prefix of a helper from the component above it, never from the helper’s own name', () => {
    const source = `const style = { '--holo-img-x': 1, '--build-style-x': 2 };`;

    expect(reportedNames(source, `${FOLDER}/helper/buildStyle.ts`)).toEqual([
      '--build-style-x',
    ]);
  });

  it('reads the component files under app/src/ and no test', () => {
    expect(
      [
        `${FOLDER}/HoloImg.tsx`,
        `${FOLDER}/helper/buildStyle.ts`,
        `${FOLDER}/__tests__/HoloImg.test.tsx`,
        'app/services/audioService.ts',
        `${FOLDER}/HoloImg.css`,
      ].filter(isComponentSource),
    ).toEqual([`${FOLDER}/HoloImg.tsx`, `${FOLDER}/helper/buildStyle.ts`]);
  });
});
