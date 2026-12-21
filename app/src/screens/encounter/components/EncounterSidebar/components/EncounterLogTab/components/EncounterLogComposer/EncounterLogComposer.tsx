import { useParams } from '@tanstack/react-router';
import { TextEditor } from '@/components/TextEditor';
import { useBorderFx } from '@/hooks/useBorderFx';
import { useEncounterLogEntries } from '@/data-access-layer';
import './EncounterLogComposer.css';

export const EncounterLogComposer = () => {
  const { encounterId } = useParams({
    from: '/adventure/$adventureId/encounter/$encounterId',
  });
  const { recordLogEntry } = useEncounterLogEntries(encounterId);
  const borderRef = useBorderFx<HTMLDivElement>('full', null);

  const onSubmit = (editorState: string) =>
    recordLogEntry('message', { editorState });

  return (
    <div ref={borderRef} className='encounter-log-composer'>
      <div className='encounter-log-composer-scroll scroll-edge-fade scroll-edge-fade--sm scroll-edge-fade--own-padding'>
        <TextEditor
          variant='message'
          textEditorId={`encounter-log-composer-${encounterId}`}
          value=''
          placeholder='Write a message...'
          onSubmit={onSubmit}
        />
      </div>
    </div>
  );
};
