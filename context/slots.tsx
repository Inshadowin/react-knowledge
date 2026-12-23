import React from "react";

type SlotContextValueType = {
  valuesMap: { [x in string]: React.ReactNode };
  register: (node: React.ReactNode) => () => void;
};

type ValuesMapType = SlotContextValueType["valuesMap"];

type SlotContextProviderProps = {
  children: React.ReactNode;
};

const defaultValue: SlotContextValueType = {
  valuesMap: {},
  register: () => () => void 0,
};

/**
 * function creates a slot context with a given name. It returns an object containing the Portal component, the withSlotContext HOC, and the useSlots hook.
 * this allows to propagate nodes from children to the parent component without a need to lif the state up.
 * @param name {string} - the name of the slot context, used for display purposes.
 * @returns { Portal: React.FC<{ children: React.ReactNode }>, withSlotContext: <P extends {} = {}>(Component: React.ComponentType<P>) => React.FC<P>, useSlots: () => React.ReactNode | null }
 */
export const createSlotContext = (name: string) => {
  const context = React.createContext<SlotContextValueType>(defaultValue);

  const useSlots = () => {
    const { valuesMap } = React.useContext(context);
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
    const value = React.useMemo(
      () => ({ valuesMap, register }),
      [valuesMap, register],
    );

    return <context.Provider value={value}>{children}</context.Provider>;
  };

  const displayName = `${name}SlotProvider`;
  Provider.displayName = displayName;

  const Portal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { register } = React.useContext(context);

    React.useEffect(() => {
      return register(children);
    }, [register, children]);

    return null;
  };

  const withSlotContext = <P extends {} = {}>(
    Component: React.ComponentType<P>,
  ) => {
    const WrappedComponent: React.FC<P> = (props: P) => {
      return (
        <Provider>
          <Component {...props} />
        </Provider>
      );
    };

    WrappedComponent.displayName = `${Component.displayName || "Component"}With${displayName}`;

    return WrappedComponent;
  };

  return { Portal, withSlotContext, useSlots };
};
