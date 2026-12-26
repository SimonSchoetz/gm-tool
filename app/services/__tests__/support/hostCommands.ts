// Stands in for the Tauri commands a services test running against the real in-memory database reaches through `invoke` from `@tauri-apps/api/core`: each command the image and device flows send resolves as the native side would, and any other command rejects, so a flow that starts calling a new command fails its test instead of passing on a silent answer.
export const SAVED_IMAGE_FILE_SIZE = 1234;
export const SAVED_AUDIO_FILE_SIZE = 4321;
export const SAVED_AUDIO_DURATION_MS = 3000;

export const answerHostCommand = (command: string): Promise<unknown> => {
  switch (command) {
    case 'save_image':
      return Promise.resolve(SAVED_IMAGE_FILE_SIZE);
    case 'read_image_bytes':
      return Promise.resolve('aW1hZ2U=');
    case 'inspect_audio':
      return Promise.resolve({
        fileSize: SAVED_AUDIO_FILE_SIZE,
        durationMs: SAVED_AUDIO_DURATION_MS,
      });
    case 'save_audio':
    case 'delete_audio':
    case 'save_image_bytes':
    case 'delete_image':
    case 'send_message':
    case 'remove_trusted_peer':
      return Promise.resolve(undefined);
    default:
      return Promise.reject(new Error(`Unexpected command: ${command}`));
  }
};

// Answers as answerHostCommand does, except that every call of `failingCommand` rejects as the native side does on a failure such as a locked file, so a test can assert what a flow leaves stored when that command fails.
export const answerHostCommandFailing =
  (failingCommand: string) =>
  (command: string): Promise<unknown> =>
    command === failingCommand
      ? Promise.reject(new Error(`Injected failure: ${command}`))
      : answerHostCommand(command);
