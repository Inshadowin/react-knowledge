# Slot Context

`createSlotContext(name)` creates a small context-based slot system. A
descendant can register content with the returned `Portal`; a consumer renders
registered content with `useSlots`. `withSlotContext` wraps a component in the
provider.

This is an example of scoped content registration, not a general replacement
for React portals. The registered content is rendered where `useSlots` is
used in the provider's subtree.

## Limitations

- potential feedback loop if you double-connect components
- `useContext` in the `children` of `Portal` might not work, as `children` are propagated to the top

Source: [`context/slots.tsx`](../../context/slots.tsx).

Package Example: [`react-slots`](https://github.com/Inshadowin/react-slots/tree/main)

## Usage examples

### Dynamic Title

Use this context approach to be able to dynamically set page title:

- in the tab title
- in the layout
- any other place you feel like it

Have `<DynamicTitle title="Dashboard" />` as a component

```tsx
const ctx = createSlotContext('Title');

type DynamicTitleProps = {
  title: React.ReactNode;
};
const DynamicTitle: React.FC<DynamicTitleProps> = ({ title }) => {
  return <ctx.Portal>{title}</ctx.Portal>;
};

const App = () => {
  const values = ctx.useSlots();

  return (
    <Layout>
      <Header>{values.at(-1) || 'Default Title'}</Header>
      <Content />
    </Layout>
  );
};
```

This way your pages can render `<DynamicTitle />` and know that latest component will propagate the title
Once that component is unmounted - it restores prev title in the tree

### Menu Bar

This allows you to collect `Actions` from all sub-components into one panel

- create context for actions
- create component that renders `Actions`
- create `ActionsPortal` components that are aware of the context

```tsx
const ctx = createSlotContext('Actions');

type ButtonProps = {
  label: string;
  // other props
};
// This component needs to cover all of the needs for buttons/links (maybe other action types)
const Button: React.FC<ButtonProps> = ({ label, ...rest }) => {
  return <button {...rest}>{label}</button>;
};

type ActionsProps = { buttons: ButtonProps[] };

// your specific layout of the buttons
const Buttons: React.FC<ActionsProps> = ({ buttons: initialButtons }) => {
  // useSecurity - actions can be permission/feature enabled. this must be hook that checks allowed actions
  const buttons = useSecurity(initialButtons);

  return 'Buttons';
};

const ActionsBar = ctx.withSlotContext(
  ({ buttons: initialButtons }: ActionsProps) => {
    const contextButtons = ctx.useSlots();
    const buttons = [...initialButtons, ...contextButtons];

    return <Buttons buttons={buttons} />;
  }
);

// same interface - but it sends buttons into first context provider
const ActionsPortal: React.FC<ActionsProps> = ({ buttons }) => {
  return <ctx.Portal>{buttons}</ctx.Portal>;
};
```

Details of the implementation:

- `ActionsProps` type is re-used by three components. This keeps them in sync
- Clear separation of the concerns: template for render, provider that uses template and portal that injects
- You can have have more complex `ActionsPortal` that can check if it's even in context. if not - just do render inline

```tsx
const Actions: React.FC<ActionsProps> = ({ buttons }) => {
  // implement this check yourself - depending of exact implementation of default Context values
  const isInContext = ctx.useIsInContext();

  return isInContext ? (
    <ctx.Portal>{buttons}</ctx.Portal>
  ) : (
    <Buttons buttons={buttons} />
  );
};
```

### Modals

Let a modal's content components contribute buttons to the modal's shared footer:

```tsx
const modalSlots = createSlotContext('Modal');

type ModalProps = { children: React.ReactNode };

const Modal = modalSlots.withSlotContext<ModalProps>(({ children }) => {
  const footerButtons = modalSlots.useSlots();

  return (
    <section role="dialog">
      <main>{children}</main>
      <footer>{footerButtons}</footer>
    </section>
  );
});

const ModalFooter: React.FC<ModalProps> = ({ children }) => (
  <modalSlots.Portal>{children}</modalSlots.Portal>
);

const DeleteAccountForm = () => {
  return (
    <>
      // inputs and other stuff
      <ModalFooter>
        <button>Cancel</button>
        <button>Delete account</button>
      </ModalFooter>
    </>
  );
};

const DeleteAccountDialog = () => (
  <Modal>
    <p>Delete this account?</p>
    <DeleteAccountForm />
  </Modal>
);
```

If your modal is a wizard, each step can provide its own buttons, shown only for that step (can also use Wizzard: https://www.npmjs.com/package/react-wizzard-light):

```tsx
type DetailsStepProps = { onNext: () => void };

const DetailsStep: React.FC<DetailsStepProps> = ({ onNext }) => (
  <>
    <p>Enter the account details.</p>
    <ModalFooter>
      <button onClick={onNext}>Continue</button>
    </ModalFooter>
  </>
);

type ConfirmationStepProps = {
  onBack: () => void;
  onComplete: () => void;
};

const ConfirmationStep: React.FC<ConfirmationStepProps> = ({
  onBack,
  onComplete,
}) => (
  <>
    <p>Review the account details.</p>
    <ModalFooter>
      <button onClick={onBack}>Back</button>
      <button onClick={onComplete}>Create account</button>
    </ModalFooter>
  </>
);

type AccountWizardProps = { onComplete: () => void };

const AccountWizard: React.FC<AccountWizardProps> = ({ onComplete }) => {
  const [step, setStep] = React.useState<'details' | 'confirmation'>('details');

  return step === 'details' ? (
    <DetailsStep onNext={() => setStep('confirmation')} />
  ) : (
    <ConfirmationStep
      onBack={() => setStep('details')}
      onComplete={onComplete}
    />
  );
};

const AccountWizardDialog: React.FC<AccountWizardProps> = props => (
  <Modal>
    <AccountWizard {...props} />
  </Modal>
);
```

This way `AccountWizard` doesn't even know about Modal itself or any buttons that it must provide

### General

Treat this pattern as a way to abstract "UI" part of the components. Not every components needs to result
in HTML. Not every component needs to be aware about other components. Not every component needs state-lift
Treat this as a way to gather data from the tree into one stack

This doesn't replace Node-portals. Portals are good when you are working with actual HTMLNode's that store their refs
If you need to be 100% sure that EVERY component (see [Limitations](##Limitations)) renders 100% the same way but in specific HTMLNode -
create context that provides ref to such container and use `React.createPortal` instead

For example, a deeply nested component can render into a specific DOM node supplied by its page:

```tsx
const PortalTargetContext = React.createContext<HTMLElement | null>(null);

const PortalTarget: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const target = React.useContext(PortalTargetContext);
  return target ? ReactDOM.createPortal(children, target) : null;
};

const DeeplyNestedComponent = () => {
  return (
    <PortalTarget>
      <div>This renders inside the page's portal target.</div>
    </PortalTarget>
  );
};

const Page = () => {
  const [target, setTarget] = React.useState<HTMLDivElement | null>(null);

  return (
    <PortalTargetContext.Provider value={target}>
      <div ref={setTarget} />
      <DeeplyNestedComponent />
    </PortalTargetContext.Provider>
  );
};

// or make this a builder for a specific component type, so different components can use it
const createPortalTargetContext = () => {
  return React.createContext<HTMLElement | null>(null);
};
```
