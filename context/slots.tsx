import React from "react";

type ValuesMapType = { [x in string]: React.ReactNode };
type RegisterType = (node: React.ReactNode) => () => void;

type SlotContextProviderProps = {
  children: React.ReactNode;
};

const defaultRegister: RegisterType = () => () => void 0;

export const createSlotContext = (name: string) => {
  const valuesContext = React.createContext<ValuesMapType>({});
  const registerContext = React.createContext<RegisterType>(defaultRegister);

  const useSlots = () => {
    const valuesMap = React.useContext(valuesContext);
    if (!Object.keys(valuesMap).length) return null;

    return (
      <>
        {Object.entries(valuesMap).map(([id, node]) => (
          <React.Fragment key={id}>{node}</React.Fragment>
        ))}
      </>
    );
  };

  const Provider: React.FC<SlotContextProviderProps> = ({ children }) => {
    const [valuesMap, setValuesMap] = React.useState<ValuesMapType>({});
    const register = React.useCallback((node: React.ReactNode) => {
      const uuid = crypto.randomUUID();
      setValuesMap(old => ({ ...old, [uuid]: node }));

      return () => {
        setValuesMap(({ [uuid]: _v, ...old }) => old);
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
    Component: React.ComponentType<P>,
  ) => {
    const MemoizedComponent = React.memo(Component);
    const WrappedComponent: React.FC<P> = (props: P) => {
      return (
        <Provider>
          <MemoizedComponent {...props} />
        </Provider>
      );
    };

    WrappedComponent.displayName = `${Component.displayName || "Component"}With${displayName}`;

    return WrappedComponent;
  };

  return { Portal, withSlotContext, useSlots };
};
