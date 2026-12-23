import React, { useLayoutEffect, useRef, useState } from 'react';
import useOnClickOutside from 'use-onclickoutside';
import type { AlignType } from 'use-rects';

import Portal from '../Portal';
import { usePopupPosition } from '@hooks';
import {
  needsClose,
  PopupContextProvider,
  usePopupContext,
} from './PopupContext';

const VIEWPORT_GAP = 8;
const VIEWPORT_MAX_WIDTH = `calc(100vw - ${VIEWPORT_GAP * 2}px)`;

const toCssSize = (size: number | string) =>
  typeof size === 'number' ? `${size}px` : size;

type TriggerProps = {
  ref: (node: HTMLDivElement | null) => void;
  onClick: () => void;
  open: boolean;
};

export type PopupProps = {
  children: React.ReactNode;
  renderTrigger: (props: TriggerProps) => React.ReactNode;

  popupAlign?: AlignType;
  popupFlip?: boolean;
  popupMaxWidth?: number | string;
  popupMinWidth?: number | string;
  open?: boolean;
  onToggle?: (open: boolean) => void;
};

const applyDefaultStyle = (
  popupPosition: ReturnType<typeof usePopupPosition>['popupPosition'],
  anchorPosition: ReturnType<typeof usePopupPosition>['anchorPosition'],
  params: Pick<PopupProps, 'popupMaxWidth' | 'popupMinWidth'> = {}
): React.CSSProperties => {
  const { popupMaxWidth, popupMinWidth } = params;
  const availableHeight =
    Math.max(anchorPosition.marginTop, anchorPosition.marginBottom) -
    VIEWPORT_GAP;

  return {
    display: 'flex',
    flexDirection: 'column',
    ...popupPosition.style,
    left: Math.max(popupPosition.style.left ?? 0, VIEWPORT_GAP),
    maxWidth:
      popupMaxWidth === undefined
        ? VIEWPORT_MAX_WIDTH
        : `min(${toCssSize(popupMaxWidth)}, ${VIEWPORT_MAX_WIDTH})`,
    minWidth:
      popupMinWidth === undefined
        ? `min(${anchorPosition.width ?? 0}px, ${VIEWPORT_MAX_WIDTH})`
        : `min(${toCssSize(popupMinWidth)}, ${VIEWPORT_MAX_WIDTH})`,
    maxHeight: availableHeight > 0 ? availableHeight : undefined,
  };
};

const PopupComponent: React.FC<PopupProps> = props => {
  const popupContext = usePopupContext();

  if (!popupContext) {
    return (
      <PopupContextProvider>
        <PopupComponent {...props} />
      </PopupContextProvider>
    );
  }

  return <BasePopup {...props} />;
};

const BasePopup: React.FC<PopupProps> = ({
  renderTrigger,
  children,
  popupAlign = 'bottomleft',
  popupMaxWidth,
  popupMinWidth,
  popupFlip = true,
  open: controlledOpen,
  onToggle,
}) => {
  const popupContext = usePopupContext();
  const [internalOpen, setInternalOpen] = useState(controlledOpen ?? false);
  const open = controlledOpen ?? internalOpen;
  const refAnchorRef = useRef<HTMLDivElement>(null!);
  const popupElementRef = useRef<HTMLDivElement | null>(null);
  const popupRefs = useRef([refAnchorRef, popupElementRef] as const).current;

  const {
    popupRef,
    anchorRef,

    popupPosition,
    anchorPosition,
  } = usePopupPosition({ enable: open, align: popupAlign, flip: popupFlip });

  useLayoutEffect(() => {
    if (!open || !popupContext) return;
    return popupContext.register(popupRefs);
  }, [open, popupContext, popupRefs]);

  const setOpen = (newOpen: boolean) => {
    if (controlledOpen === undefined) setInternalOpen(newOpen);
    onToggle?.(newOpen);
  };
  const handleToggle = () => setOpen(!open);
  const handleClickOutside = (event: MouseEvent | TouchEvent) => {
    if (!open) return;

    const popup = popupElementRef.current;
    if (!popup) return;

    if (
      popupContext &&
      !needsClose(popupContext.getStack(), popupRefs, event)
    ) {
      return;
    }

    setOpen(false);
  };

  useOnClickOutside(refAnchorRef, handleClickOutside);
  const style = applyDefaultStyle(popupPosition, anchorPosition, {
    popupMaxWidth,
    popupMinWidth,
  });

  return (
    <>
      {renderTrigger({
        ref: node => {
          if (node) anchorRef(node);
          if (node) refAnchorRef.current = node;
        },
        onClick: handleToggle,
        open,
      })}
      {open && (
        <Portal
          style={style}
          providedRef={node => {
            if (node) popupRef(node);
            popupElementRef.current = node;
          }}
        >
          {children}
        </Portal>
      )}
    </>
  );
};

export const Popup = PopupComponent;

export default React.memo(Popup) as typeof Popup;
