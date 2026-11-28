export function listenForKey(key: string, handler: () => void): () => void {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== key) {
      return;
    }
    event.preventDefault();
    if (!event.repeat) {
      handler();
    }
  };
  window.addEventListener("keydown", onKeyDown);
  return () => window.removeEventListener("keydown", onKeyDown);
}
