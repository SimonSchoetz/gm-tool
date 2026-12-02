import { useTypingSetting } from '@/hooks/useTypingSetting';
import { H2 } from '../H2/H2';
import { Section } from '../Section/Section';
import { SettingToggleRow } from '../SettingToggleRow/SettingToggleRow';
import './TextEditingSection.css';

export const TextEditingSection = () => {
  const { isEnabled: isAutocorrectEnabled, toggle: toggleAutocorrect } =
    useTypingSetting('autocorrect');
  const {
    isEnabled: isAutoCapitalizationEnabled,
    toggle: toggleAutoCapitalization,
  } = useTypingSetting('autoCapitalization');

  return (
    <Section>
      <H2 heading='Text Editing' />

      <div className='text-editing-section-rows'>
        <SettingToggleRow
          label='Autocorrect'
          isEnabled={isAutocorrectEnabled}
          onToggle={toggleAutocorrect}
        />
        <SettingToggleRow
          label='Auto-Capitalization'
          isEnabled={isAutoCapitalizationEnabled}
          onToggle={toggleAutoCapitalization}
        />
      </div>
    </Section>
  );
};
