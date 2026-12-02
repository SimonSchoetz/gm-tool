import { useTypingSetting } from '../useTypingSetting';
import { buildTypingAttributes } from './helper/buildTypingAttributes';

export const useTypingAttributes = () => {
  const { isEnabled: isAutocorrectEnabled } = useTypingSetting('autocorrect');
  const { isEnabled: isAutoCapitalizationEnabled } =
    useTypingSetting('autoCapitalization');

  return buildTypingAttributes(
    isAutocorrectEnabled,
    isAutoCapitalizationEnabled,
  );
};
