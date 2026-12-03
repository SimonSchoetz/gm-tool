// @vitest-environment node

// @ts-check
import { afterEach, describe, expect, it } from 'vitest';
import rule from '../no-extensionless-node-host-import.js';
import { lintInMemory } from './support/lintInMemory.js';
import { writeTempProject } from './support/tempProject.js';

describe('no-extensionless-node-host-import', () => {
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
      filename: at('entry.ts'),
      options: [{ entries: [at('entry.ts')] }],
    }).map((message) => message.ruleId);
  };

  it('reports an extensionless import in a file a configured entry loads', () => {
    const sources = {
      'entry.ts': "import './a';\n",
      'a.ts': 'export {};\n',
    };

    expect(reportingRules(sources)).toEqual(['local/rule-under-test']);
  });

  it('accepts the import with its file extension', () => {
    const sources = {
      'entry.ts': "import './a.ts';\n",
      'a.ts': 'export {};\n',
    };

    expect(reportingRules(sources)).toEqual([]);
  });
});
