import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';
import { act } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';

import { Popup } from '.';

jest.mock('../../hooks', () => ({
  useDelay: ({ value }: { value: boolean }) => value,
  usePopupPosition: () => ({
    popupRef: () => undefined,
    anchorRef: () => undefined,
    popupPosition: { style: {} },
    anchorPosition: { marginTop: 100, marginBottom: 100, width: 100 },
  }),
}));

const triggerMouseDown = (element: Element) => {
  element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
};

const triggerClick = (element: Element) => {
  element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
};

describe('Popup', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (
      globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
  });

  it('keeps a parent open when its child popup is clicked', async () => {
    await act(async () => {
      root.render(
        <Popup
          renderTrigger={({ ref, onClick }) => (
            <div ref={ref}>
              <button onClick={onClick}>Parent trigger</button>
            </div>
          )}
        >
          <div data-testid="parent-popup">
            <span>Parent content</span>
            <Popup
              renderTrigger={({ ref, onClick }) => (
                <div ref={ref}>
                  <button onClick={onClick}>Child trigger</button>
                </div>
              )}
            >
              <button>Child content</button>
            </Popup>
          </div>
        </Popup>
      );
    });

    await act(async () => triggerClick(document.querySelector('button')!));
    await act(async () =>
      triggerClick(
        [...document.querySelectorAll('button')].find(
          button => button.textContent === 'Child trigger'
        )!
      )
    );

    const childContent = [...document.querySelectorAll('button')].find(
      button => button.textContent === 'Child content'
    )!;
    await act(async () => triggerMouseDown(childContent));

    expect(
      document.querySelector('[data-testid="parent-popup"]')
    ).not.toBeNull();
    expect(childContent.isConnected).toBe(true);
  });

  it('still closes a child when the parent popup is clicked', async () => {
    await act(async () => {
      root.render(
        <Popup
          renderTrigger={({ ref, onClick }) => (
            <div ref={ref}>
              <button onClick={onClick}>Parent trigger</button>
            </div>
          )}
        >
          <div>
            <button>Parent content</button>
            <Popup
              renderTrigger={({ ref, onClick }) => (
                <div ref={ref}>
                  <button onClick={onClick}>Child trigger</button>
                </div>
              )}
            >
              <span>Child content</span>
            </Popup>
          </div>
        </Popup>
      );
    });

    await act(async () => triggerClick(document.querySelector('button')!));
    const buttons = [...document.querySelectorAll('button')];
    await act(async () =>
      triggerClick(
        buttons.find(button => button.textContent === 'Child trigger')!
      )
    );
    await act(async () =>
      triggerMouseDown(
        buttons.find(button => button.textContent === 'Parent content')!
      )
    );

    expect(document.body.textContent).not.toContain('Child content');
    expect(document.body.textContent).toContain('Parent content');
  });
});
