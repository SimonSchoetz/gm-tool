import type { MouseEvent } from 'react';
import { TriangleAlert as TriangleAlertIcon } from 'lucide-react';
import { ActionContainer } from '@/components/ActionContainer/ActionContainer';
import { useAudioTracks } from '@/data-access-layer';
import { useAudioPlayer } from '@/providers/AudioPlayerProvider';
import { cn } from '@/util/className';
import { findLoadedTrack } from '../../helper/findLoadedTrack';
import { getNameView } from './helper/getNameView';
import { useNameScroll } from './hooks/useNameScroll';
import './PlayerTrackName.css';

export const PlayerTrackName = () => {
  const { loadedTrackId, hasFailed } = useAudioPlayer();
  const { tracks } = useAudioTracks();
  const loadedTrack = findLoadedTrack(tracks, loadedTrackId);
  const { text, look, announcement } = getNameView(loadedTrack, hasFailed);
  const {
    boxRef,
    textRef,
    buttonRef,
    isCutOff,
    isReducedMotion,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    toggleHold,
  } = useNameScroll(`${loadedTrackId ?? ''} ${text}`);

  const onMouseDown = (event: MouseEvent) => {
    event.preventDefault();
  };

  return (
    <div
      className={cn('player-track-name', look && `player-track-name--${look}`)}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      {look === 'failed' ? <TriangleAlertIcon aria-hidden='true' /> : null}
      <div ref={boxRef} className='player-track-name-box'>
        <span
          ref={textRef}
          className='player-track-name-text'
          aria-hidden={isCutOff}
        >
          {text}
        </span>
      </div>
      {/* Over the box rather than around the text, so the box's fade never hides the focus ring. */}
      {isCutOff ? (
        <ActionContainer
          ref={buttonRef}
          type='button'
          className='player-track-name-button'
          label={text}
          onMouseDown={onMouseDown}
          onClick={toggleHold}
          onFocus={onFocus}
          onBlur={onBlur}
        />
      ) : null}
      {isCutOff && isReducedMotion ? (
        <div className='player-track-name-tooltip' aria-hidden='true'>
          {text}
        </div>
      ) : null}
      {/* Always mounted: a live region that appears with its text is not read. */}
      <span role='status' className='player-track-name-status'>
        {announcement}
      </span>
    </div>
  );
};
