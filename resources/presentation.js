(() => {
  const player = document.querySelector('[data-presentation]');
  if (!player) return;

  const slides = [...player.querySelectorAll('.presentation-slide')];
  const picker = [...player.querySelectorAll('[data-slide]')];
  const videos = [...player.querySelectorAll('video')];
  const previous = player.querySelector('[data-previous]');
  const next = player.querySelector('[data-next]');
  const count = player.querySelector('[data-slide-count]');
  const caption = player.querySelector('[data-slide-caption]');
  const fullscreen = player.querySelector('[data-fullscreen]');
  let current = -1;

  const pauseVideos = () => videos.forEach(video => video.pause());
  const show = (index, updateAddress = true) => {
    if (!Number.isInteger(index) || index < 0 || index >= slides.length) return;
    if (index !== current) pauseVideos();
    slides.forEach((slide, position) => { slide.hidden = position !== index; });
    picker.forEach((button, position) => {
      if (position === index) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    current = index;
    previous.disabled = index === 0;
    next.disabled = index === slides.length - 1;
    count.textContent = `${index + 1} / ${slides.length}`;
    caption.textContent = slides[index].dataset.title;
    if (updateAddress) {
      try { history.replaceState(null, '', `#slide-${index + 1}`); } catch {}
    }
  };
  const fromAddress = () => {
    const match = /^#slide-([1-4])$/.exec(location.hash);
    show(match ? Number(match[1]) - 1 : 1, false);
  };

  picker.forEach(button => button.addEventListener('click', () => show(Number(button.dataset.slide))));
  previous.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  player.addEventListener('keydown', event => {
    // Keep native video controls and focused buttons' keyboard behavior.
    if (event.target.closest('video, button, a, input, select, textarea')) return;
    const destinations = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: slides.length - 1 };
    if (Object.hasOwn(destinations, event.key)) {
      event.preventDefault();
      show(destinations[event.key]);
    }
  });
  videos.forEach(video => {
    video.addEventListener('play', () => {
      videos.forEach(other => { if (other !== video) other.pause(); });
    });
    video.addEventListener('error', () => {
      video.parentElement.querySelector('.video-fallback').hidden = false;
    });
  });
  if (document.fullscreenEnabled && player.requestFullscreen) {
    fullscreen.hidden = false;
    fullscreen.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement === player) await document.exitFullscreen();
        else await player.requestFullscreen();
      } catch {
        fullscreen.textContent = 'Fullscreen unavailable';
      }
    });
    document.addEventListener('fullscreenchange', () => {
      const active = document.fullscreenElement === player;
      fullscreen.textContent = active ? 'Exit fullscreen' : 'Fullscreen';
      fullscreen.setAttribute('aria-pressed', String(active));
    });
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseVideos(); });
  window.addEventListener('pagehide', pauseVideos);
  window.addEventListener('hashchange', fromAddress);
  fromAddress();
})();
