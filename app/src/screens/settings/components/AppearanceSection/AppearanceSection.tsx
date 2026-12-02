import { useAnimationSetting } from '@/hooks/useAnimationSetting';
import { H2 } from '../H2/H2';
import { Section } from '../Section/Section';
import { SettingToggleRow } from '../SettingToggleRow/SettingToggleRow';

export const AppearanceSection = () => {
  const { isEnabled, toggle } = useAnimationSetting();

  return (
    <Section>
      <H2 heading='Appearance' />

      <SettingToggleRow
        label='Background Animation'
        isEnabled={isEnabled}
        onToggle={toggle}
      />
    </Section>
  );
};
