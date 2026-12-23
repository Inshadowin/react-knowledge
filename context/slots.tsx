import React from 'react';

type EntryType<T = React.ReactNode> = { id: string; node: T };
type ValuesType = EntryType<React.ReactNode>[];
type RegisterType = (node: React.ReactNode) => () => void;

type SlotContextProviderProps = { children: React.ReactNode };

const defaultRegister: RegisterType = () => () => void 0;

export const createSlotContext = (name: string) => {
  const valuesContext = React.createContext<ValuesType>([]);
  const registerContext = React.createContext<RegisterType>(defaultRegister);

  const useSlots = () => {
    const valuesMap = React.useContext(valuesContext);
    if (!valuesMap.length) return null;

    return (
      <>
        {valuesMap.map(({ id, node }) => (
          <React.Fragment key={id}>{node}</React.Fragment>
        ))}
      </>
    );
  };

  const Provider: React.FC<SlotContextProviderProps> = ({ children }) => {
    const [valuesMap, setValuesMap] = React.useState<ValuesType>([]);
    const register = React.useCallback((node: React.ReactNode) => {
      const uuid = crypto.randomUUID();
      setValuesMap(old => [...old, { id: uuid, node }]);

      return () => {
        setValuesMap(old => old.filter(entry => entry.id !== uuid));
      };
    }, []);

    return (
      <registerContext.Provider value={register}>
        <valuesContext.Provider value={valuesMap}>
          {children}
        </valuesContext.Provider>
      </registerContext.Provider>
    );
  };

  const displayName = `${name}SlotProvider`;
  Provider.displayName = displayName;

  const Portal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const register = React.useContext(registerContext);

    React.useEffect(() => {
      return register(children);
    }, [register, children]);

    return null;
  };

  const withSlotContext = <P extends {} = {}>(
    Component: React.ComponentType<P>
  ) => {
    const MemoizedComponent = React.memo(Component);
    const WrappedComponent: React.FC<P> = (props: P) => {
      return (
        <Provider>
          <MemoizedComponent {...props} />
        </Provider>
      );
    };

    WrappedComponent.displayName = `${Component.displayName || 'Component'}With${displayName}`;

    return WrappedComponent;
  };

  return { Portal, withSlotContext, useSlots };
};
