# Lists

React just can't work with lists. No, it can't, they lied to you. It can work with 30-40 items in the list, sure. Now let's work with 10_000 items - and you page will suffer more than Sisyphus. Yes, it was virtualized in terms of the DOM, page still is dead as a hammer. I'll show you the only viable solution yet for working with the lists. There might be more, depends on how you construct components, but generally it must have all of these:

- Virtualized render with optimized container state
- Wrappers for each of list items that are memoized and know when to render
- Unique identifiers for list (not an index)
- Batching components for your list

All this is useless if each item has some logic that depends on other items. Or you are able to LIFT that logic to the list component itself

## Virtualized

You can try to use something from npm's. And there are some good options, but we share knowledge here. So if YOU had to implement it, what would you do?

- Create a Provider. It must work with DOM-Node and must provide DOMRect for that Node

```jsx
const VirtualProvider = ({ nodeCss, children }) => {
  const node = useNode(nodeCss);
  const nodeDomRect = useNodeDomRect(node);

  return <Virtual.Provider value={nodeDomRect}>{children}</Virtual.Provider>;
};
```

`useNodeDomRect` is up to you, this must measure the position of the scroll element for your list.

Also you need `VirtualElement` of some sort

```jsx
const VirtualElement = ({
  children,
  as: As = "div",
  placeholder = <Skeleton />,
}) => {
  const ref = useRef(null);

  const nodeDomRect = useUodeDomRect(); // From the provider
  const isInViewPort = useIsInViewPort(ref, nodeDomRect); // Some geometry math

  return <As ref={ref}>{isInViewPort ? children : placeholder}</As>;
};
```

Yes, you can use Intersection Observer API. But, you'd have to add it to every item. And why would you have 10_000 Intersection Observers on your page? Why are you doing it, mister Anderson?

This example is just a raw idea, not an implementation. It shows you, that measurements and events must be reduced to a minimum. And calculations must be simple and fast. Also placeholder has to be of the same height as an actual item.

## Wrappers

ItemApi must be fixed, and not depend on list items or anything else. These functions are const through all lifecycle of component. That's why this item will only change if item or itemKey changes

```jsx
const ListItem = React.memo(
  ({ item, itemKey, updateItem, renderItem, ...restOfItemApi }) => {
    // you can make something more fancy than this.
    // updateItem might support predicate
    // it's your list API, not mine
    const handleUpdateItem = useCallback(
      newItem => updateItem(newItem, itemKey),
      [updateItem, itemKey]
    );

    // you get the idea
    // just like handleUpdateItem you change general function to specific for this itemKey
    const otherApiWraps = {};

    return renderItem({
      item,
      itemKey,
      updateItem: handleUpdateItem,
      ...otherApiWraps,
    });
  }
);
```

## Unique identifiers

Make sure that list has some ID's. NEver use Index, it's just wrong. So ensure it at the time of validation of data, make user to specify them. Provide a way to use `keyof T` as a way to use some field as a key.

## Batching

You can use your existing component for List Render. And use that as a part of new BatchRender.

Key points:

- item has some sort of key
- no transformations here, just passing props inside of ListItem
- no extra DOM elements, no presentation here

```jsx
// Component that renders a batch of rows
const Rows = React.memo(({ items, ...eachItemProps }) => {
  return (
    <>
      {items.map(item => (
        <ListItem
          {...eachItemProps}
          item={item}
          key={item.key}
          key={item.itemKey}
        />
      ))}
    </>
  );
});

// Component that creates batches
const ListTemplate = ({ items, batchSize = 50, ...eachItemProps }) => {
  const batches = useMemo(() => batch(items, batchSize), [items, batchSize]);

  return (
    <>
      {batches.map(batch => (
        <Rows {...eachItemProps} key={batch.key} items={batch} />
      ))}
    </>
  );
};
```

The issue here is that `batch` will re-create all batches if anything changes. So you most likely you need to create a way to track changes and know what batch was affected. Not an easy task if you have dynamic items. If you don't and this is just a display - don't bother. You can find example for such useBatch here. You can optimize it more, but I've made code readable so you get the idea there

Note that most likely it will be an overkill, and re-batching will be slower than actually running all of the items memoized render. I'll get some benchmarks, but again it depends on what type of list you need

