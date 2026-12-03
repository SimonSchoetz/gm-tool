// @vitest-environment node

// @ts-check
import { afterEach, describe, expect, it } from 'vitest';
import rule from '../no-import-past-index.js';
import { lintInMemory } from './support/lintInMemory.js';
import { writeTempProject } from './support/tempProject.js';

describe('no-import-past-index', () => {
  /** @type {ReturnType<typeof writeTempProject>} */
  let project;

  afterEach(() => {
    project.remove();
  });

  /** @param {Record<string, string>} sources */
  const reportingRules = (sources) => {
    project = writeTempProject(sources);
    const { files, at } = project;
    return lintInMemory({
      rule,
      files,
      filename: at('importer.ts'),
    }).map((message) => message.ruleId);
  };

  it('reports an import that reaches past a folder index', () => {
    const sources = {
      'importer.ts': "import './mod/inner';\n",
      'mod/index.ts': 'export {};\n',
      'mod/inner.ts': 'export {};\n',
    };

    expect(reportingRules(sources)).toEqual(['local/rule-under-test']);
  });

  it('accepts an import of the folder index', () => {
    const sources = {
      'importer.ts': "import './mod';\n",
      'mod/index.ts': 'export {};\n',
      'mod/inner.ts': 'export {};\n',
    };

    expect(reportingRules(sources)).toEqual([]);
  });
});
