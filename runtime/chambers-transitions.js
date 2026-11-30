(() => {
  const navigation = performance.getEntriesByType("navigation")[0];
  if (navigation?.type !== "navigate" || !document.referrer || location.hash) return;
  const source = new URL(document.referrer);
  if (source.origin === location.origin && source.pathname !== location.pathname) {
    document.documentElement.classList.add("motion-route-enter");
  }
})();
