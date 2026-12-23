import React from 'react';
import ReactDOM from 'react-dom';
import clsx from 'clsx';

import { useDelay } from '@hooks';

type DivProps = React.DetailedHTMLProps<
  React.HTMLAttributes<HTMLDivElement>,
  HTMLDivElement
>;

export type PortalProps = {
  as?: React.ElementType<DivProps>;

  container?: HTMLElement;
  children: React.ReactNode;

  open?: boolean;
  className?: string;
  style: React.CSSProperties;
  providedRef?: (node: HTMLDivElement | null) => void;
};

const Portal: React.FC<PortalProps> = ({
  children,
  container,
  style,
  className,
  open = true,
  providedRef,
  as: As = 'div',
}) => {
  const visible = useDelay({
    value: open,
    defaultValue: false,
    initWithDefault: true,
    delay: 10,
  });

  const popupElement = (
    <As
      ref={providedRef}
      style={style}
      className={clsx(
        className,
        'fixed z-popover py-sm transition-non-position',
        visible ? 'visible opacity-100' : 'invisible opacity-0'
      )}
    >
      {children}
    </As>
  );

  return ReactDOM.createPortal(popupElement, container || document.body);
};

export default React.memo(Portal) as typeof Portal;
