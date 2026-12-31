let timer: ReturnType<typeof setInterval> | null = null;

self.onmessage = ({ data: isRunning }: MessageEvent<boolean>) => {
  if (timer !== null) clearInterval(timer);
  timer = isRunning
    ? setInterval(() => {
        postMessage(null);
      }, 20)
    : null;
};
