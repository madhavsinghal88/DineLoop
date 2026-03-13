/* ============================================
   SOCIAL DINNER EXPERIENCE
   DineLoop Landing Page Engine
   ============================================ */

class SocialDinnerExperience {
  constructor() {
    this.modules = {};
    this.init();
  }

  async init() {
    // Wait for DOM
    await this.domReady();

    // Initialize modules
    this.modules.preloader = new Preloader(() => {
      this.modules.smoothScroll = new SmoothScroll();
      this.modules.heroAnimation = new HeroAnimation();
      this.modules.navbar = new NavbarController();
      this.modules.sectionReveal = new SectionReveal();
      this.modules.statsCounter = new StatsCounter();
      this.modules.mapInteraction = new MapInteraction();
      this.modules.carousel = new Carousel();
      this.modules.faqAccordion = new FAQAccordion();
    });
  }

  domReady() {
    return new Promise(resolve => {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', resolve);
      } else {
        resolve();
      }
    });
  }
}

/* ============================================
   PRELOADER
   ============================================ */
class Preloader {
  constructor(onComplete) {
    this.el = document.getElementById('preloader');
    this.text = document.getElementById('preloader-text');
    this.onComplete = onComplete;
    this.animate();
  }

  animate() {
    const letters = this.text.querySelectorAll('span');

    gsap.set(letters, { y: '110%' });

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.to(this.el, {
          opacity: 0,
          duration: 0.6,
          ease: 'power2.inOut',
          onComplete: () => {
            this.el.classList.add('hidden');
            if (this.onComplete) this.onComplete();
          }
        });
      }
    });

    tl.to(letters, {
      y: '0%',
      duration: 0.8,
      stagger: 0.05,
      ease: 'power3.out',
      delay: 0.3
    });

    tl.to({}, { duration: 0.4 }); // Pause

    tl.to(letters, {
      y: '-110%',
      duration: 0.5,
      stagger: 0.03,
      ease: 'power3.in'
    });
  }
}

/* ============================================
   SMOOTH SCROLL (Lenis)
   ============================================ */
class SmoothScroll {
  constructor() {
    this.lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    this.raf(0);

    // Connect Lenis to GSAP ScrollTrigger
    this.lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      this.lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  raf(time) {
    this.lenis.raf(time);
    requestAnimationFrame(this.raf.bind(this));
  }
}

/* ============================================
   HERO ANIMATION
   ============================================ */
class HeroAnimation {
  constructor() {
    this.hero = document.querySelector('.hero');
    this.visual = document.querySelector('.hero-visual');
    this.bg = document.querySelector('.hero-bg img');
    this.content = document.querySelector('.hero-content');
    this.subtitle = document.querySelector('.hero-subtitle');
    this.buttons = document.querySelector('.hero-buttons');
    this.indicator = document.getElementById('scroll-indicator');

    this.initEntrance();
    this.initScrollAnimations();
    this.initScrollIndicator();
  }

  initEntrance() {
    const lineInners = document.querySelectorAll('.hero-content .line-inner');

    const tl = gsap.timeline({ delay: 0.2 });

    tl.to(lineInners, {
      y: '0%',
      duration: 1,
      stagger: 0.15,
      ease: 'power3.out'
    });

    tl.to(this.subtitle, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power2.out'
    }, '-=0.4');

    tl.fromTo(this.buttons, {
      opacity: 0,
      y: 20
    }, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power2.out'
    }, '-=0.4');

    tl.fromTo(this.indicator, {
      opacity: 0
    }, {
      opacity: 1,
      duration: 1,
      ease: 'power2.out'
    }, '-=0.3');
  }

  initScrollAnimations() {
    // Parallax on hero background
    gsap.to(this.bg, {
      scale: 1.3,
      filter: 'brightness(0.2)',
      scrollTrigger: {
        trigger: this.hero,
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
      }
    });

    // Fade out hero content on scroll
    gsap.to(this.content, {
      opacity: 0,
      y: -80,
      scrollTrigger: {
        trigger: this.hero,
        start: '10% top',
        end: '40% top',
        scrub: 1,
      }
    });

    // Hide scroll indicator
    gsap.to(this.indicator, {
      opacity: 0,
      scrollTrigger: {
        trigger: this.hero,
        start: '5% top',
        end: '15% top',
        scrub: 1,
      }
    });
  }

  initScrollIndicator() {
    gsap.to(this.indicator.querySelector('.arrow'), {
      y: 8,
      duration: 1,
      repeat: -1,
      yoyo: true,
      ease: 'power1.inOut'
    });

    this.indicator.addEventListener('click', () => {
      const section = document.getElementById('how-it-works');
      if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }
}

/* ============================================
   NAVBAR CONTROLLER
   ============================================ */
class NavbarController {
  constructor() {
    this.navbar = document.getElementById('navbar');
    this.toggle = document.getElementById('mobile-toggle');
    this.links = document.getElementById('nav-links');

    this.initScroll();
    this.initMobile();
    this.initSmoothLinks();
  }

  initScroll() {
    let lastScroll = 0;
    const threshold = 80;

    window.addEventListener('scroll', this.debounce(() => {
      const current = window.scrollY;
      if (current > threshold) {
        this.navbar.classList.add('scrolled');
      } else {
        this.navbar.classList.remove('scrolled');
      }
      lastScroll = current;
    }, 10));
  }

  initMobile() {
    this.toggle.addEventListener('click', () => {
      this.toggle.classList.toggle('open');
      this.links.classList.toggle('open');
      document.body.style.overflow = this.links.classList.contains('open') ? 'hidden' : '';
    });

    // Close on link click
    this.links.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        this.toggle.classList.remove('open');
        this.links.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  initSmoothLinks() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (href === '#') return;
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  debounce(fn, wait) {
    let timeout;
    return function (...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => fn.apply(this, args), wait);
    };
  }
}

/* ============================================
   SECTION REVEAL (ScrollTrigger)
   ============================================ */
class SectionReveal {
  constructor() {
    this.revealElements = document.querySelectorAll('.reveal');
    this.init();
  }

  init() {
    this.revealElements.forEach((el, i) => {
      gsap.fromTo(el,
        {
          opacity: 0,
          y: 50,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            end: 'top 60%',
            toggleActions: 'play none none none',
          },
          delay: (el.closest('.steps-grid') || el.closest('.categories-grid') || el.closest('.stats-grid'))
            ? Array.from(el.parentElement.children).indexOf(el) * 0.15
            : 0,
        }
      );
    });
  }
}

/* ============================================
   STATS COUNTER
   ============================================ */
class StatsCounter {
  constructor() {
    this.counters = document.querySelectorAll('.stat-number');
    this.init();
  }

  init() {
    this.counters.forEach(counter => {
      const target = parseInt(counter.dataset.target);
      const suffix = counter.dataset.suffix || '';

      ScrollTrigger.create({
        trigger: counter,
        start: 'top 80%',
        once: true,
        onEnter: () => {
          this.animateCounter(counter, target, suffix);
        }
      });
    });
  }

  animateCounter(el, target, suffix) {
    const obj = { val: 0 };
    gsap.to(obj, {
      val: target,
      duration: 2.5,
      ease: 'power2.out',
      onUpdate: () => {
        const v = Math.floor(obj.val);
        if (target >= 1000000) {
          el.textContent = (v / 1000000).toFixed(1) + 'M' + suffix;
        } else if (target >= 1000) {
          el.textContent = Math.floor(v / 1000).toLocaleString() + ',' + String(v % 1000).padStart(3, '0') + suffix;
        } else {
          el.textContent = v + suffix;
        }
      }
    });
  }
}

/* ============================================
   MAP INTERACTION
   ============================================ */
class MapInteraction {
  constructor() {
    this.mapContainer = document.querySelector('.map-container');
    this.markers = document.querySelectorAll('.map-marker');
    this.init();
  }

  init() {
    // Animate markers on scroll
    this.markers.forEach((marker, i) => {
      const dot = marker.querySelector('.marker-dot');
      const pulse = marker.querySelector('.marker-pulse');

      gsap.set(dot, { scale: 0, transformOrigin: 'center' });
      gsap.set(pulse, { opacity: 0 });

      ScrollTrigger.create({
        trigger: this.mapContainer,
        start: 'top 70%',
        once: true,
        onEnter: () => {
          gsap.to(dot, {
            scale: 1,
            duration: 0.6,
            ease: 'back.out(2)',
            delay: i * 0.15
          });
        }
      });
    });

    // Hover interactions
    this.markers.forEach(marker => {
      marker.addEventListener('mouseenter', () => {
        const text = marker.querySelector('text');
        gsap.to(text, { opacity: 1, y: -5, duration: 0.3 });
      });

      marker.addEventListener('mouseleave', () => {
        const text = marker.querySelector('text');
        gsap.to(text, { opacity: 0, y: 0, duration: 0.3 });
      });
    });
  }
}

/* ============================================
   CAROUSEL (Testimonials)
   ============================================ */
class Carousel {
  constructor() {
    this.track = document.getElementById('testimonial-track');
    this.dots = document.querySelectorAll('.testimonial-dot');
    this.prevBtn = document.getElementById('prev-testimonial');
    this.nextBtn = document.getElementById('next-testimonial');
    this.cards = this.track ? this.track.querySelectorAll('.testimonial-card') : [];
    this.currentIndex = 0;
    this.autoplayInterval = null;
    this.totalSlides = this.cards.length;

    if (this.track && this.totalSlides > 0) {
      this.init();
    }
  }

  init() {
    this.prevBtn.addEventListener('click', () => this.prev());
    this.nextBtn.addEventListener('click', () => this.next());

    this.dots.forEach(dot => {
      dot.addEventListener('click', () => {
        this.goTo(parseInt(dot.dataset.index));
      });
    });

    this.startAutoplay();

    // Pause on hover
    const slider = document.getElementById('testimonial-slider');
    slider.addEventListener('mouseenter', () => this.stopAutoplay());
    slider.addEventListener('mouseleave', () => this.startAutoplay());

    // Touch swipe
    this.initTouch();
  }

  goTo(index) {
    this.currentIndex = ((index % this.totalSlides) + this.totalSlides) % this.totalSlides;
    this.track.style.transform = `translateX(-${this.currentIndex * 100}%)`;
    this.updateDots();
  }

  next() {
    this.goTo(this.currentIndex + 1);
  }

  prev() {
    this.goTo(this.currentIndex - 1);
  }

  updateDots() {
    this.dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === this.currentIndex);
    });
  }

  startAutoplay() {
    this.stopAutoplay();
    this.autoplayInterval = setInterval(() => this.next(), 5000);
  }

  stopAutoplay() {
    if (this.autoplayInterval) {
      clearInterval(this.autoplayInterval);
      this.autoplayInterval = null;
    }
  }

  initTouch() {
    let startX = 0;
    let endX = 0;

    this.track.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      this.stopAutoplay();
    }, { passive: true });

    this.track.addEventListener('touchmove', (e) => {
      endX = e.touches[0].clientX;
    }, { passive: true });

    this.track.addEventListener('touchend', () => {
      const diff = startX - endX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) this.next();
        else this.prev();
      }
      this.startAutoplay();
    });
  }
}

/* ============================================
   FAQ ACCORDION
   ============================================ */
class FAQAccordion {
  constructor() {
    this.items = document.querySelectorAll('.faq-item');
    this.init();
  }

  init() {
    this.items.forEach(item => {
      const question = item.querySelector('.faq-question');
      const answer = item.querySelector('.faq-answer');

      question.addEventListener('click', () => {
        const isActive = item.classList.contains('active');

        // Close all first
        this.items.forEach(other => {
          if (other !== item) {
            this.close(other);
          }
        });

        if (isActive) {
          this.close(item);
        } else {
          this.open(item);
        }
      });
    });
  }

  open(item) {
    const answer = item.querySelector('.faq-answer');
    const inner = answer.querySelector('.faq-answer-inner');
    item.classList.add('active');

    gsap.to(answer, {
      height: inner.offsetHeight,
      duration: 0.5,
      ease: 'power2.out'
    });
  }

  close(item) {
    const answer = item.querySelector('.faq-answer');
    item.classList.remove('active');

    gsap.to(answer, {
      height: 0,
      duration: 0.4,
      ease: 'power2.inOut'
    });
  }
}

/* ============================================
   INITIALIZE EXPERIENCE
   ============================================ */
const experience = new SocialDinnerExperience();
