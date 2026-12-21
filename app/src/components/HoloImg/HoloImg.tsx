import { FCProps } from '@/types/fcProps.type';
import { useRef, type CSSProperties } from 'react';
import { cn } from '@/util/className';
import { ImageById } from '../ImageById';
import './HoloImg.css';
import ImagePlaceholderFrame from '../ImagePlaceholderFrame/ImagePlaceholderFrame';
import { NEUTRAL_TILT_POINTER } from './HoloImg.constants';
import { useTiltFX } from './hooks/useTiltFX';
import { HoloFX } from './components/HoloFX/HoloFX';
import { HoloImgTitle } from './components/HoloImgTitle/HoloImgTitle';

type Props = {
  image_id: string | null;
  title: string;
  dimensions: React.ComponentProps<typeof ImagePlaceholderFrame>['dimensions'];
};

export const HoloImg: FCProps<Props> = ({ image_id, title, dimensions }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  useTiltFX(containerRef);
  return (
    <div
      ref={containerRef}
      style={NEUTRAL_TILT_POINTER as CSSProperties}
      className='tilt-fx-container'
    >
      <ImagePlaceholderFrame
        reflectsLight='above-children'
        dimensions={dimensions}
        className='tilt-fx'
      >
        <div className='holo-img-content border-fx-clip border-fx-clip--fill'>
          <HoloFX />

          <HoloImgTitle
            title={title}
            className={cn(!image_id && 'holo-img-title--always-active')}
          />

          {image_id && (
            <ImageById imageId={image_id} alt={title} className='holo-img' />
          )}
        </div>
      </ImagePlaceholderFrame>
    </div>
  );
};
