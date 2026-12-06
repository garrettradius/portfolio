// garrett michaud — main page
// Just one job: the pause / play button on the video.

(() => {
  const iframe = document.querySelector('.video iframe');
  const button = document.querySelector('.video-toggle');
  if (!iframe || !button) return;

  // YouTube lets us control an embedded video by sending it small messages.
  const send = (func) =>
    iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*');

  let playing = true;

  function render() {
    button.setAttribute('aria-pressed', String(!playing));
    button.setAttribute('aria-label', playing ? 'pause video' : 'play video');
  }

  // If someone has "reduce motion" turned on, don't autoplay: start paused.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    iframe.src = iframe.src.replace('autoplay=1', 'autoplay=0');
    playing = false;
    render();
  }

  button.addEventListener('click', () => {
    playing = !playing;
    send(playing ? 'playVideo' : 'pauseVideo');
    render();
  });
})();
