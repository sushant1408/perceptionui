/** Props over their defaults. One passed as `undefined` counts as left out, as it does for a default in React. */
export function withDefaults<D extends object, P extends object>(defaults: D, props: P) {
  const given = Object.fromEntries(Object.entries(props).filter(([, value]) => value !== undefined));
  return { ...defaults, ...given } as Omit<P, keyof D> & Required<Pick<P, keyof P & keyof D>>;
}
