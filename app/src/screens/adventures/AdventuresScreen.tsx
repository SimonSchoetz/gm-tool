import { useAdventures } from '@/data-access-layer';
import './AdventuresScreen.css';
import { ToAdventureBtn } from './components/ToAdventureBtn/ToAdventureBtn';
import { NewItemBtn } from '@/components/NewItemBtn';
import { LoadingIcon } from '@/components/LoadingIcon/LoadingIcon';
import { useRouter } from '@tanstack/react-router';
import { buildEntityPath } from '@domain';
import { ADVENTURE_PREVIEW_HEIGHT, PREVIEW_WIDTH } from '../screens.constants';

export const AdventuresScreen = () => {
  const router = useRouter();
  const { adventures, loading, createAdventure } = useAdventures();

  const handleAdventureCreation = async () => {
    const newAdventureId = await createAdventure();
    void router.navigate({
      to: buildEntityPath('adventures', newAdventureId, null),
    });
  };

  if (loading) {
    return (
      <div className='content-center'>
        <LoadingIcon />
      </div>
    );
  }

  const adventurePreviewDimensions = {
    '--adventures-screen-preview-width': `${PREVIEW_WIDTH}px`,
    '--adventures-screen-preview-height': `${ADVENTURE_PREVIEW_HEIGHT}px`,
  } as React.CSSProperties;

  const onCreateClick = () => {
    void handleAdventureCreation();
  };

  return (
    <ul
      className='content-center adventure-list-container scroll-edge-fade scroll-edge-fade--no-top scroll-edge-fade--no-bottom scroll-edge-fade--shadow-gutter'
      style={adventurePreviewDimensions}
    >
      <li key='new-adventure'>
        <NewItemBtn
          className='new-adventure-btn'
          variant='large'
          label={'Create new adventure'}
          onClick={onCreateClick}
        />
      </li>

      {adventures.map((adventure) => (
        <li key={adventure.id}>
          <ToAdventureBtn adventure={adventure} />
        </li>
      ))}
    </ul>
  );
};
