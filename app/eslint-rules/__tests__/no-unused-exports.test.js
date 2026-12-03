// @vitest-environment node

// @ts-check
import { afterEach, describe, expect, it } from 'vitest';
import rule from '../no-unused-exports.js';
import { lintInMemory } from './support/lintInMemory.js';
import { writeTempProject } from './support/tempProject.js';

describe('no-unused-exports', () => {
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
      filename: at('a.ts'),
    }).map((message) => message.ruleId);
  };

  it('reports an export no file imports', () => {
    const sources = {
      'a.ts': 'export const used = 1;\nexport const unused = 2;\n',
      'b.ts': "import { used } from './a';\nconsole.log(used);\n",
    };

    expect(reportingRules(sources)).toEqual(['local/rule-under-test']);
  });

  it('accepts an export another file imports', () => {
    const sources = {
      'a.ts': 'export const used = 1;\n',
      'b.ts': "import { used } from './a';\nconsole.log(used);\n",
    };

    expect(reportingRules(sources)).toEqual([]);
  });
});
