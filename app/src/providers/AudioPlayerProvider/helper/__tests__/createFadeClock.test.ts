import { describe, expect, it, vi } from 'vitest';
import { createFadeClock } from '../createFadeClock';

const stubWorker = () => {
  const worker = {
    postMessage: vi.fn(),
    onmessage: null as (() => void) | null,
  };
  const create = vi.fn(function () {
    return worker;
  });
  vi.stubGlobal('Worker', create);
  return { worker, create };
};

describe('createFadeClock', () => {
  it('runs one worker, started on demand and told to stop, and ticks once for each of its messages', () => {
    const { worker, create } = stubWorker();
    const clock = createFadeClock();
    const onTick = vi.fn();
    clock.stop();
    expect(create).not.toHaveBeenCalled();

    clock.start(onTick);
    worker.onmessage?.();
    clock.stop();
    clock.start(onTick);

    expect(onTick).toHaveBeenCalledOnce();
    expect(create).toHaveBeenCalledOnce();
    expect(worker.postMessage.mock.calls).toEqual([[true], [false], [true]]);
  });
});
