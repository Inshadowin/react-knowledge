# Common problems

React isn't perfect by any means. But it provides some cool features that other Frameworks don't. So let's see main issues and how to fix them

## Why it re-mounts

Re-mount, or mount in general happens when:

- Element appears first time
- Element's key changes
- Element's position is changed
- Element's type is changed

Maybe there are more ways to say it, but these cover all cases. So let's dive into each of them

- Element appears first time

Pretty easy. First time component is rendered everything works in unique way: useState initializes value, etc.
It happens without our way to change it. So nothing more to add

- Element's key changes

```jsx
const Component = ({ userId }) => {
  const { user, loading } = useFetch(() => getUser(userId), [userId]);

  return <UserForm key={user.id} user={user} />;
};
```

If you don't have that `key` part - you will have some problems. If your `Component` will have `userId` changed - data will be fetched. But form will not be re-initialized. So it may not update at all, or update partially. That's not good at all

On the other hand - change `key` on your own if you need to re-mount component/element

- Element's position is changed

```jsx
const Component = ({ hasError, error }) => {
  if (hasError) {
    return (
      <div>
        <span>{error}</span>
        <input />
      </div>
    );
  }

  return (
    <div>
      <input />
    </div>
  );
};
```

In this case, if `hasError` changes `<input />` will be re-mounted. Not a big deal, but if it's some interesting Component - you might not want it.
It happens because of react-reconciler (check it out, it's cool). Basically, it checks for hierarchy, and looks at position and element types.
So in this case `<input />` was inside of `div` and on position `1` and switched to postion `0`. That means it will re-mount.
Use conditional rendering in this case, since it will preserve postion

```jsx
const Component = ({ hasError, error }) => {
  return (
    <div>
      {hasError && <span>{error}</span>}
      <input />
    </div>
  );
};
```

- Element's type is changed

Similar to prev. step - type matters. If you construct component type dynamically - you might need to memoize it, or just use render-function

```jsx
const AppRoutes = () => {
  const OurCoolRoute = () => {}; // Whatever
  const OurCoolRoute = useCallback(() => {}, [deps]); // Whatever

  return (
    <Switch>
      // Hello re-mount, my old friend
      <Route component={OurCoolRoute} />
      // Better, but will re-mount on deps change
      <Route component={OurCoolRoute} />
      // This works better
      <Route render={() => <Cool />} />
    </Switch>
  );
};
```

Key difference between `() => <Component />` and `<Component />` is the fact that function is called and `<Component />` = `React.createElement(Component)`. So render function can change as much as you want, but `Component` type stays the same, it just gets props. So nice to know it

## Why it re-renders

Because it can. The base idea of React is not reactive at all. When something changes in the parent component -> all children (and their children, and children's children, etc.) render until the very last one. Main reasons for render are:

- Change of the local state
  - Change of the context (which is same idea as change of local state. with some diff to it, but still)
- Change of the prop's
- Render of the parent

With first case we can't do anything. It changes - we must React. You must be doing something wrong (like mutating the state) if it doesn't.

Next two points are more interesting. You can counter them by using React.memo(i'll tell more about it later). It will allow you to skip unnecessary renders if all of the props stay THE SAME. So you should remember that `[] !== []` and `{} !== {}`, etc. But what you didn't know was that `<Component /> !== <Component />`. Yeah, if your component accepts `children` you midht never get `React.memo` value out of it. More examples later on, but general idea is this. Only way to prevent extra renders - is using `React.memo` and hooks like `useCallback` and `useMemo`.

This is a stab at idea of `lifting the state` as that's not usually the answer and the idea itself is more applied to the `stateless`/`statefull` templates, rather than fixing your optimization issues

