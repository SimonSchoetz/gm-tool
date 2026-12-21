import { GlassPanel } from '@/components/GlassPanel/GlassPanel';
import { ListConfigSection } from './components/ListConfigSection';
import { AppearanceSection } from './components/AppearanceSection/AppearanceSection';
import { DevicesSection } from './components/DevicesSection';
import { TextEditingSection } from './components/TextEditingSection/TextEditingSection';
import { BorderEffectsSection } from './components/BorderEffectsSection/BorderEffectsSection';
import './SettingsScreen.css';

export const SettingsScreen = () => (
  <GlassPanel className='settings-screen'>
    <div className='settings-screen-content scroll-edge-fade scroll-edge-fade--keep-scrollbar'>
      <AppearanceSection />

      <TextEditingSection />

      <BorderEffectsSection />

      <ListConfigSection />

      <DevicesSection />
    </div>
  </GlassPanel>
);
