// The seed runs in a Vite server of its own, since the services it calls import through path aliases that this config bundle cannot resolve; `@platform` and `nanoid` point at seed/seedPlatform.ts and seed/seedNanoid.ts there.
import { join, resolve } from 'node:path';
import { createServer, type ResolvedConfig } from 'vite';
import type { runSeed } from './seed/seed.ts';
import type { CommandContext } from './commands.ts';

export const seedDatabase = async (
  context: CommandContext,
  webServerConfig: ResolvedConfig,
): Promise<void> => {
  const seedServer = await createServer({
    configFile: false,
    root: webServerConfig.root,
    // A cache folder of its own: in the web server's, the two servers' differing configs make each start re-optimize the other's dependencies.
    cacheDir: join(webServerConfig.cacheDir, 'seed-server'),
    resolve: {
      // The first matching alias wins, so this entry shadows the config's own `@platform`.
      alias: [
        {
          find: '@platform',
          replacement: resolve(import.meta.dirname, 'seed/seedPlatform.ts'),
        },
        {
          find: 'nanoid',
          replacement: resolve(import.meta.dirname, 'seed/seedNanoid.ts'),
        },
        ...webServerConfig.resolve.alias,
      ],
    },
    // The seed server is never listened on and is closed as soon as the seed has run, so these only keep it from opening an HTTP server, a WebSocket server and a file watcher meanwhile; a test could see them only through a fixed port or OS file handles, state app/CLAUDE.md — Testing keeps tests from reading.
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  try {
    const seedModule = (await seedServer.ssrLoadModule(
      resolve(import.meta.dirname, 'seed/seed.ts'),
    )) as { runSeed: typeof runSeed };
    await seedModule.runSeed(context);
  } finally {
    await seedServer.close();
  }
};
