(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Video cards: loop silently and keep playing throughout, hover included. */
  document.querySelectorAll("[data-experiment-video]").forEach((card) => {
    const video = card.querySelector("video");
    if (!video || reduceMotion) return;

    const play = () => video.play().catch(() => {});

    // Autoplay is only allowed once the browser knows the video is muted and
    // has something to show, so wait for data rather than firing on load.
    if (video.readyState >= 2) play();
    else video.addEventListener("loadeddata", play, { once: true });
  });

  /* Slideshow card: cross-fade the stills, and hold on the current one while
     hovered for the same reason. */
  document.querySelectorAll("[data-experiment-slideshow]").forEach((card) => {
    const slides = [...card.querySelectorAll(".experiment__slide")];
    if (slides.length < 2) return;

    const INTERVAL = 2500;
    let i = 0;
    let timer = 0;

    const advance = () => {
      slides[i].classList.remove("is-current");
      i = (i + 1) % slides.length;
      slides[i].classList.add("is-current");
    };

    const start = () => {
      if (reduceMotion || timer) return;
      timer = setInterval(advance, INTERVAL);
    };
    const stop = () => {
      clearInterval(timer);
      timer = 0;
    };

    start();
    card.addEventListener("pointerenter", stop);
    card.addEventListener("pointerleave", start);
    card.addEventListener("focusin", stop);
    card.addEventListener("focusout", start);

    // Nothing to animate while the tab is hidden.
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else if (!card.matches(":hover")) start();
    });
  });
})();
