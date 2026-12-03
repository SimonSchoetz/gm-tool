import { HtmlProps } from '@/types/htmlProps.type';
import { FCProps } from '@/types/fcProps.type';
import './HoloImgTitle.css';
import { cn } from '@/util/className';

type Props = HtmlProps<'div'> & {
  title: string;
};

export const HoloImgTitle: FCProps<Props> = ({ title, className }) => (
  <div className={cn('holo-img-title content-center', className)}>{title}</div>
);
