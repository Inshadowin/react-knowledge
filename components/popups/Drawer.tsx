import Portal from '../Portal';
import { CloseButton } from '../CloseButton';
import { useKeyPressed } from '@hooks';

export type DrawerProps = {
  open: boolean;
  title: React.ReactNode;
  children: React.ReactNode;
  onClose: () => void;
  width?: string;
};

/** A portal-backed side panel for supporting content that should not replace the current page. */
export const Drawer = ({
  open,
  title,
  children,
  onClose,
  width = '42rem',
}: DrawerProps) => {
  useKeyPressed('Escape', onClose, open);

  return (
    <Portal open={open} style={{ inset: 0, padding: 0 }}>
      <div
        className="absolute inset-0 bg-black bg-opacity-25"
        aria-hidden="true"
        onClick={onClose}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="app-drawer-title"
        className={`absolute inset-y-0 right-0 flex w-full flex-col border-l border-border bg-surface shadow-raised transition-transform duration-normal ease-out ${open ? 'translate-x-0' : 'translate-x-full'}`}
        style={{ maxWidth: width }}
      >
        <header className="flex shrink-0 items-center justify-between gap-lg border-b border-border px-lg py-md">
          <h2
            id="app-drawer-title"
            className="truncate text-heading-lg font-bold text-content-primary"
          >
            {title}
          </h2>
          <CloseButton
            ariaLabel="Close panel"
            onClick={onClose}
          />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </section>
    </Portal>
  );
};
