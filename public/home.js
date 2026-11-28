document.documentElement.classList.add('js');

const carousel = document.querySelector('#hero-carousel');
if (carousel) {
  const cards = [...carousel.querySelectorAll('.showcase-card')];
  const dots = [...carousel.querySelectorAll('[data-slide]')];
  const counter = carousel.querySelector('#carousel-counter');
  const toggle = carousel.querySelector('#carousel-toggle');
  const progressBar = carousel.querySelector('#carousel-progress-bar');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration = 5200;
  let current = 0;
  let timer = null;
  let progressAnimation = null;
  let userPaused = reduceMotion;
  let hovered = false;
  let focused = false;

  function restartProgress() {
    if (progressAnimation) progressAnimation.cancel();
    progressBar.style.transform = 'scaleX(0)';
    if (reduceMotion || userPaused || hovered || focused) return;
    progressAnimation = progressBar.animate(
      [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
      { duration, easing: 'linear', fill: 'forwards' }
    );
  }

  function render() {
    cards.forEach((card, index) => {
      const offset = (index - current + cards.length) % cards.length;
      card.classList.toggle('is-active', offset === 0);
      card.classList.toggle('is-next', offset === 1);
      card.classList.toggle('is-prev', offset === cards.length - 1);
      card.classList.toggle('is-hidden', offset > 1 && offset < cards.length - 1);
      card.setAttribute('aria-hidden', String(offset !== 0));
    });
    dots.forEach((dot, index) => {
      dot.classList.toggle('active', index === current);
      if (index === current) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
    restartProgress();
  }

  function clearTimer() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  function startTimer() {
    clearTimer();
    if (userPaused || hovered || focused || reduceMotion || document.hidden) return;
    timer = setInterval(() => {
      current = (current + 1) % cards.length;
      render();
    }, duration);
  }

  function syncPauseState() {
    const paused = userPaused || hovered || focused;
    toggle.querySelector('span').textContent = userPaused ? '继续' : '暂停';
    toggle.querySelector('use').setAttribute('href', userPaused ? '/icons.svg#i-play' : '/icons.svg#i-pause');
    toggle.setAttribute('aria-pressed', String(userPaused));
    if (progressAnimation) {
      if (paused) progressAnimation.pause();
      else progressAnimation.play();
    }
    if (paused) clearTimer();
    else startTimer();
  }

  function goTo(index) {
    current = (index + cards.length) % cards.length;
    render();
    startTimer();
  }

  carousel.querySelector('#carousel-prev').addEventListener('click', () => goTo(current - 1));
  carousel.querySelector('#carousel-next').addEventListener('click', () => goTo(current + 1));
  dots.forEach((dot) => dot.addEventListener('click', () => goTo(Number(dot.dataset.slide))));
  toggle.addEventListener('click', () => {
    userPaused = !userPaused;
    syncPauseState();
  });
  carousel.addEventListener('mouseenter', () => { hovered = true; syncPauseState(); });
  carousel.addEventListener('mouseleave', () => { hovered = false; syncPauseState(); });
  carousel.addEventListener('focusin', () => { focused = true; syncPauseState(); });
  carousel.addEventListener('focusout', (event) => {
    if (!carousel.contains(event.relatedTarget)) {
      focused = false;
      syncPauseState();
    }
  });
  document.addEventListener('visibilitychange', syncPauseState);
  carousel.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') goTo(current - 1);
    if (event.key === 'ArrowRight') goTo(current + 1);
  });

  render();
  syncPauseState();
}

const revealItems = [...document.querySelectorAll('.poster-figure, .section-heading, .problem-card, .feature-grid article, .risk-card, .scenario-list article, .cta-section')];
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  revealItems.forEach((item, index) => {
    item.classList.add('reveal');
    item.style.setProperty('--reveal-delay', `${(index % 4) * 70}ms`);
  });
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
  revealItems.forEach((item) => observer.observe(item));
}
