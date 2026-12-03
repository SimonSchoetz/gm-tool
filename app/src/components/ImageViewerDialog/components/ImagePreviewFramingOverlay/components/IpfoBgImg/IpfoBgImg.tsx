import { ImageById } from '../../../../../ImageById';
import { FCProps } from '@/types/fcProps.type';
import { useState } from 'react';
import './IpfoBgImg.css';
import { FrameState } from '../../helper/clampFrame';
import { IPFO_FRAME_BORDER_WIDTH } from '../../ImagePreviewFramingOverlay.constants';
import { getBgImageOffset } from './helper/getBgImageOffset';

type Props = {
  imageId: string;
  dimensions: { width: number; height: number };
  frameState: FrameState;
};

export const IpfoBgImg: FCProps<Props> = ({
  imageId,
  dimensions,
  frameState,
}) => {
  const [naturalSize, setNaturalSize] = useState<{
    w: number;
    h: number;
  } | null>(null);

  const imageWidth = naturalSize?.w ?? 0;
  const imageHeight = naturalSize?.h ?? 0;

  const coverScale = Math.max(
    dimensions.width / imageWidth,
    dimensions.height / imageHeight,
  );

  const borderOffset = IPFO_FRAME_BORDER_WIDTH * 2;
  const offsetX = imageWidth * coverScale - dimensions.width + borderOffset;
  const offsetY = imageHeight * coverScale - dimensions.height + borderOffset;
  const isImageLoaded = naturalSize !== null;
  const xOffset = getBgImageOffset(isImageLoaded, offsetX, frameState.x);
  const yOffset = getBgImageOffset(isImageLoaded, offsetY, frameState.y);

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    setNaturalSize({
      w: e.currentTarget.naturalWidth,
      h: e.currentTarget.naturalHeight,
    });
  };

  const bgImageStyles = {
    '--rt-ipfo-bg-img-scaled-w': `${imageWidth * coverScale}px`,
    '--rt-ipfo-bg-img-scaled-h': `${imageHeight * coverScale}px`,
    '--rt-ipfo-bg-img-x-offset': `${xOffset}px`,
    '--rt-ipfo-bg-img-y-offset': `${yOffset}px`,
  } as React.CSSProperties;

  return (
    <ImageById
      imageId={imageId}
      alt=''
      aria-hidden
      className='ipfo-bg-img'
      style={bgImageStyles}
      onLoad={handleImageLoad}
    />
  );
};
