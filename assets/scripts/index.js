    // Hero carousel controls and autoplay.
    const heroSlides = Array.from(document.querySelectorAll('.hero-slide'));
    const heroDots = Array.from(document.querySelectorAll('.carousel-dot'));
    const heroRegion = document.getElementById('heroSlides');
    let heroIndex = 0;
    let heroTimer = null;
    let heroManuallyPaused = false;
    const heroToggle = document.getElementById('heroToggle');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function showHeroSlide(index) {
      heroIndex = (index + heroSlides.length) % heroSlides.length;
      heroSlides.forEach((slide, i) => {
        const selected = i === heroIndex;
        slide.classList.toggle('active', selected);
        slide.setAttribute('aria-hidden', String(!selected));
      });
      heroDots.forEach((dot, i) => {
        const selected = i === heroIndex;
        dot.classList.toggle('active', selected);
        if (selected) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    }
    function stopHeroAutoplay() { window.clearInterval(heroTimer); heroTimer = null; }
    function startHeroAutoplay() {
        stopHeroAutoplay();
        if (!reducedMotion && !heroManuallyPaused) {
            heroTimer = window.setInterval(
            () => showHeroSlide(heroIndex + 1),
            9000
            );
        }
    }
    heroRegion.addEventListener('mouseenter', stopHeroAutoplay);
    heroRegion.addEventListener('mouseleave', startHeroAutoplay);
    heroRegion.addEventListener('focusin', stopHeroAutoplay);
    heroRegion.addEventListener('focusout', event => {
      if (!heroRegion.contains(event.relatedTarget)) startHeroAutoplay();
    });
    document.getElementById('heroPrev').addEventListener('click', () => { heroManuallyPaused = true; stopHeroAutoplay(); showHeroSlide(heroIndex - 1); });
    document.getElementById('heroNext').addEventListener('click', () => { heroManuallyPaused = true; stopHeroAutoplay(); showHeroSlide(heroIndex + 1); });
    heroDots.forEach((dot, i) => dot.addEventListener('click', () => { heroManuallyPaused = true; stopHeroAutoplay(); showHeroSlide(i); }));
    heroToggle.addEventListener('click', () => {
        heroManuallyPaused = !heroManuallyPaused;

        if (heroManuallyPaused) {
            stopHeroAutoplay();
            heroToggle.textContent = 'Play';
            heroToggle.setAttribute('aria-label', 'Resume slideshow');
        } else {
            startHeroAutoplay();
            heroToggle.textContent = 'Pause';
            heroToggle.setAttribute('aria-label', 'Pause slideshow');
        }
    });
    startHeroAutoplay();
    // Gentle guided breathing: inhale 4 seconds, hold 2 seconds, exhale 6 seconds.
    const orbit = document.getElementById('breathOrbit');
    const promptText = document.getElementById('breathPrompt');
    const countText = document.getElementById('breathCount');
    const toggleButton = document.getElementById('breathToggle');
    const resetButton = document.getElementById('breathReset');
    const statusText = document.getElementById('breathStatus');
    const phases = [
      { name: 'Inhale', seconds: 4, className: 'inhale', hint: 'Breathe in gently' },
      { name: 'Hold', seconds: 2, className: 'hold', hint: 'Rest softly' },
      { name: 'Exhale', seconds: 6, className: 'exhale', hint: 'Let the breath go' }
    ];
    let phaseIndex = 0;
    let secondsLeft = phases[0].seconds;
    let breathingTimer = null;
    let breathingActive = false;

    function showBreathPhase() {
      const phase = phases[phaseIndex];
      orbit.className = 'breath-orbit ' + phase.className;
      promptText.textContent = phase.name;
      countText.textContent = secondsLeft + (secondsLeft === 1 ? ' second' : ' seconds');
      statusText.textContent = phase.hint + '. There is no need to force your breath.';
    }

    function breathTick() {
      secondsLeft -= 1;
      if (secondsLeft <= 0) {
        phaseIndex = (phaseIndex + 1) % phases.length;
        secondsLeft = phases[phaseIndex].seconds;
      }
      showBreathPhase();
    }

    function startBreathing() {
      if (breathingActive) return;
      breathingActive = true;
      toggleButton.textContent = 'Pause';
      showBreathPhase();
      breathingTimer = window.setInterval(breathTick, 1000);
    }

    function pauseBreathing() {
      breathingActive = false;
      window.clearInterval(breathingTimer);
      breathingTimer = null;
      toggleButton.textContent = 'Continue';
      promptText.textContent = 'Paused';
      countText.textContent = 'Take your time';
      orbit.className = 'breath-orbit';
      statusText.textContent = 'Whenever you feel ready, you can continue or reset.';
    }

    function resetBreathing() {
      window.clearInterval(breathingTimer);
      breathingTimer = null;
      breathingActive = false;
      phaseIndex = 0;
      secondsLeft = phases[0].seconds;
      toggleButton.textContent = 'Start breathing';
      promptText.textContent = 'Ready?';
      countText.textContent = 'Take your time';
      orbit.className = 'breath-orbit';
      statusText.textContent = 'A gentle pattern: inhale for 4, hold for 2, exhale for 6.';
    }

    toggleButton.addEventListener('click', () => {
      if (breathingActive) pauseBreathing();
      else startBreathing();
    });
    resetButton.addEventListener('click', resetBreathing);

    // Grounding checklist progress and reset.
    const groundingChecks = Array.from(document.querySelectorAll('.grounding-list input[type="checkbox"]'));
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');

    function updateProgress() {
      const completed = groundingChecks.filter(check => check.checked).length;
      progressFill.style.width = (completed / groundingChecks.length * 100) + '%';
      progressText.textContent = completed + ' of 5 steps completed' + (completed === 5 ? ' Â· Well done, you took a moment for yourself.' : '');
    }
    groundingChecks.forEach(check => check.addEventListener('change', updateProgress));
    document.getElementById('groundingReset').addEventListener('click', () => {
      groundingChecks.forEach(check => { check.checked = false; });
      updateProgress();
    });

    // Copy support numbers with a graceful fallback.
    document.querySelectorAll('[data-copy]').forEach(button => {
      button.addEventListener('click', async () => {
        const value = button.dataset.copy;
        const message = button.parentElement.querySelector('.copy-status');
        try {
          await navigator.clipboard.writeText(value);
          message.textContent = 'Copied ' + value + ' to your clipboard.';
        } catch (error) {
          message.textContent = 'Please copy this number: ' + value;
        }
      });
    });
