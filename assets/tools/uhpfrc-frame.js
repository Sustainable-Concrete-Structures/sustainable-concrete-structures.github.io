(() => {
  const frame = document.querySelector('iframe[data-uhpfrc-assessment]');
  if (!frame || !('ResizeObserver' in window)) return;

  let observer;
  function fitCalculator() {
    observer?.disconnect();
    const root = frame.contentDocument?.getElementById('root');
    if (!root) return;
    const resize = () => {
      const height = Math.ceil(root.getBoundingClientRect().height);
      if (height > 0) frame.style.height = height + 2 + 'px';
    };
    observer = new ResizeObserver(resize);
    observer.observe(root);
    resize();
  }
  frame.addEventListener('load', fitCalculator);
  fitCalculator();
})();
