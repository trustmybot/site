(() => {
  // One shot per caption, in order. `hold` is the part of the scroll where the camera rests,
  // `frame` is the area of the laptop it shows [x, y, width, height], and `pageY` is how far
  // the dashboard on the screen has scrolled.
  const shots = [
    { hold: [0, .03], frame: [0, -50, 1560, 1010], pageY: 0 },
    { hold: [.13, .18], frame: [130, 8, 1300, 826], pageY: 0 },
    { hold: [.28, .34], frame: [146, 150, 700, 170], pageY: 0 },
    { hold: [.44, .51], frame: [206, 400, 350, 230], pageY: 0, marked: true },
    { hold: [.61, .69], frame: [150, 30, 480, 350], pageY: -700 },
    { hold: [.78, .86], frame: [150, 30, 480, 350], pageY: -700, verdict: '.failed' },
    { hold: [.93, 1], frame: [150, 30, 480, 350], pageY: -700, verdict: '.passed' },
  ];
  const lastShot = shots.length - 1;

  const find = selector => document.querySelector(selector);
  const findAll = selector => [...document.querySelectorAll(selector)];

  const root = document.documentElement;
  const nav = find('nav');
  const story = find('#story');
  const laterSections = findAll('main > section:not(#story)');
  const camera = find('.camera');
  const laptop = find('.laptop');
  const dashboard = find('.dashboard');
  const marker = find('.marker');
  const scrollHint = find('.scroll-hint');
  const captions = findAll('.caption');
  const verdicts = shots.flatMap((shot, index) => shot.verdict ? [{ index, card: find(shot.verdict) }] : []);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const clamp = value => Math.max(0, Math.min(1, value));
  const smoothstep = t => t * t * (3 - 2 * t);
  const mix = (from, to, t) => from + (to - from) * t;

  const scroll = { progress: 0 };

  function poseFor([x, y, width, height]) {
    const scale = Math.min(camera.clientWidth * .94 / width, camera.clientHeight * .94 / height, 2);
    return { scale, x: x + width / 2, y: y + height / 2 };
  }

  // Zooms at an even rate and moves the centre in step with it, so the target never drifts out of view.
  function poseBetween(from, to, t) {
    const scale = Math.exp(mix(Math.log(from.scale), Math.log(to.scale), t));
    const sameScale = Math.abs(to.scale - from.scale) < .001;
    const travel = sameScale ? t : (1 / from.scale - 1 / scale) / (1 / from.scale - 1 / to.scale);
    return { scale, x: mix(from.x, to.x, travel), y: mix(from.y, to.y, travel) };
  }

  function show(element, opacity) {
    element.style.opacity = opacity;
    element.style.pointerEvents = opacity > .02 ? 'auto' : 'none';
  }

  function shotsAt(progress) {
    const current = shots.map(shot => progress >= shot.hold[0]).lastIndexOf(true);
    const next = Math.min(current + 1, lastShot);
    const restEnd = shots[current].hold[1];
    const travelled = current === next ? 0 : clamp((progress - restEnd) / (shots[next].hold[0] - restEnd));
    return { current, next, travelled, captioned: travelled < .5 ? current : next };
  }

  function draw() {
    const { progress } = scroll;
    const { current, next, captioned, ...shot } = shotsAt(progress);
    const from = shots[current];
    const to = shots[next];

    const travelled = reducedMotion.matches ? Math.round(shot.travelled) : shot.travelled;
    const eased = smoothstep(travelled);
    const presence = index => index === current ? 1 - eased : index === next ? eased : 0;

    const pose = poseBetween(poseFor(from.frame), poseFor(to.frame), eased);
    const left = camera.clientWidth / 2 - pose.x * pose.scale;
    const top = camera.clientHeight / 2 - pose.y * pose.scale;
    laptop.style.transform = `translate(${left}px, ${top}px) scale(${pose.scale})`;
    dashboard.style.transform = `translateY(${mix(from.pageY, to.pageY, eased)}px)`;
    marker.style.transform = `scaleX(${presence(shots.findIndex(shot => shot.marked))})`;

    let verdictPresence = 0;
    for (const { index, card } of verdicts) {
      const opacity = clamp(presence(index) * 2 - 1);
      show(card, opacity);
      card.style.transform = `translate(-50%, -50%) scale(${mix(.9, 1, opacity)})`;
      verdictPresence += presence(index);
    }
    laptop.style.opacity = 1 - .88 * clamp(verdictPresence);

    const captionOpacity = clamp(Math.abs(travelled - .5) * 5);
    captions.forEach((caption, index) => show(caption, index === captioned ? captionOpacity : 0));
    scrollHint.style.opacity = progress < .02 ? 1 : 0;
  }

  const scrollRange = () => story.offsetHeight - innerHeight;
  const storyProgress = () => clamp(-story.getBoundingClientRect().top / scrollRange());
  const scrollAt = progress => story.offsetTop + progress * scrollRange();

  function followScroll() {
    scroll.progress = storyProgress();
    draw();
  }

  function scrubStory() {
    return gsap.matchMedia().add({
      reduced: '(prefers-reduced-motion: reduce)',
      full: '(prefers-reduced-motion: no-preference)',
    }, ({ conditions }) => {
      gsap.fromTo(scroll, { progress: 0 }, {
        progress: 1,
        ease: 'none',
        onUpdate: draw,
        scrollTrigger: {
          trigger: story,
          start: 'top top',
          end: 'bottom bottom',
          scrub: conditions.reduced ? true : .7,
        },
      });
    });
  }

  function revealProof() {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.proof', { clipPath: 'inset(6% 7% 6% 7% round 48px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 0px)',
        ease: 'none',
        scrollTrigger: { trigger: '.proof', start: 'top 85%', end: 'top 15%', scrub: .5 },
      });
    });
  }

  const hasGsap = Boolean(window.gsap && window.ScrollTrigger);

  function startScene() {
    const listeners = new AbortController();
    const { signal } = listeners;
    const resizeObserver = new ResizeObserver(draw);
    const storyMotion = hasGsap ? scrubStory() : null;

    if (!hasGsap) {
      addEventListener('scroll', followScroll, { passive: true, signal });
      followScroll();
    }
    resizeObserver.observe(camera);
    reducedMotion.addEventListener('change', draw, { signal });
    draw();

    return () => {
      listeners.abort();
      resizeObserver.disconnect();
      storyMotion?.revert();
      for (const element of [laptop, dashboard, marker, scrollHint, ...captions, ...verdicts.map(({ card }) => card)]) {
        element.removeAttribute('style');
      }
    };
  }

  const hasScene = () => root.classList.contains('scene');

  function captionInColumn() {
    const index = captions.map(caption => {
      const { top, height } = caption.getBoundingClientRect();
      return top <= nav.offsetHeight + height / 2;
    }).lastIndexOf(true);
    return Math.max(0, index);
  }

  // The reader's place in terms both layouts share: a caption of the story, or a share of a later section.
  function readPlace() {
    // The section at the top of the window, except that the first one counts once it fills half of it: by then
    // the story's pinned stage is scrolling away.
    const section = laterSections.filter(({ offsetTop }, index) => offsetTop - scrollY <= (index ? 0 : innerHeight / 2)).pop();
    if (!section) return { caption: hasScene() ? shotsAt(storyProgress()).captioned : captionInColumn() };
    const passed = scrollY - section.offsetTop;
    return { section, share: passed / (passed < 0 ? innerHeight : section.offsetHeight) };
  }

  function scrollOfPlace({ caption, section, share }) {
    if (section) return section.offsetTop + share * (share < 0 ? innerHeight : section.offsetHeight);
    if (caption === 0) return story.offsetTop;
    if (hasScene()) return scrollAt(mix(...shots[caption].hold, .5));
    return captions[caption].getBoundingClientRect().top + scrollY - nav.offsetHeight;
  }

  let stopScene = null;
  let place = null;
  let restoredScroll = null;

  function applyLayout() {
    stopScene?.();
    root.classList.toggle('scene', sceneFits());
    if (place) {
      scrollTo(0, scrollOfPlace(place));
      restoredScroll = scrollY;
    }
    stopScene = hasScene() ? startScene() : null;
    if (hasGsap) ScrollTrigger.refresh();
  }

  // The place is noted as the reader scrolls, because a rotation has already moved the page by the time it is
  // reported. It is kept after a switch until they scroll, so turning back returns them to where they were.
  function trackReader() {
    if (sceneFits() !== hasScene()) applyLayout();
    else if (scrollY !== restoredScroll) {
      place = readPlace();
      restoredScroll = null;
    }
  }

  if (hasGsap) {
    gsap.registerPlugin(ScrollTrigger);
    revealProof();
  }
  applyLayout();
  trackReader();
  addEventListener('scroll', trackReader, { passive: true });
  new ResizeObserver(trackReader).observe(viewportProbe);

  captions.forEach((caption, index) => caption.addEventListener('focusin', () => {
    if (caption.style.pointerEvents === 'none') scrollTo(0, scrollAt(shots[index].hold[0]));
  }));

  const osButtons = findAll('.os-switch button');
  osButtons.forEach(button => button.addEventListener('click', () => {
    osButtons.forEach(other => other.setAttribute('aria-pressed', other === button));
    findAll('.command').forEach(command => command.classList.toggle('chosen', command.dataset.os === button.dataset.os));
  }));

  const copyButton = find('#copy');
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(find('.command.chosen pre').textContent);
      copyButton.textContent = 'Copied';
    } catch {
      copyButton.textContent = 'Select the text to copy';
    }
    setTimeout(() => { copyButton.textContent = 'Copy command'; }, 1800);
  });
})();
