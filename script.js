(function () {
  "use strict";

  /* ---------------------------------------------------------------
     Header
     --------------------------------------------------------------- */
  const header = document.getElementById("siteHeader");
  const burger = document.getElementById("burger");
  const nav = document.getElementById("primaryNav");
  const body = document.body;

  const onScroll = () => {
    header.classList.toggle("is-stuck", window.scrollY > 10);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const closeMenu = () => {
    body.classList.remove("menu-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Открыть меню");
  };

  burger.addEventListener("click", () => {
    const open = !body.classList.contains("menu-open");
    body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && body.classList.contains("menu-open")) {
      closeMenu();
      burger.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (!body.classList.contains("menu-open")) return;
    if (!event.target.closest(".site-header")) closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 980) closeMenu();
  });

  /* ---------------------------------------------------------------
     Open / closed status (Anapa = Europe/Moscow)
     --------------------------------------------------------------- */
  const statusLong = document.querySelectorAll("[data-open-status]");
  const statusShort = document.querySelectorAll("[data-open-status-short]");
  const timeFormatter = new Intl.DateTimeFormat("ru-RU", {
    timeZone: "Europe/Moscow",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const updateOpenStatus = () => {
    const parts = timeFormatter.formatToParts(new Date());
    const get = (type) => Number(parts.find((part) => part.type === type).value);
    const minutes = (get("hour") % 24) * 60 + get("minute");
    const isOpen = minutes >= 8 * 60 && minutes < 23 * 60 + 40;

    statusLong.forEach((node) => {
      node.textContent = isOpen ? "Открыто до 23:40" : "Откроется в 08:00";
    });

    statusShort.forEach((node) => {
      node.textContent = isOpen ? "Открыто" : "Закрыто";
      node.classList.toggle("is-closed", !isOpen);
    });
  };
  updateOpenStatus();
  setInterval(updateOpenStatus, 60 * 1000);

  /* ---------------------------------------------------------------
     Reveal on scroll
     --------------------------------------------------------------- */
  const revealNodes = document.querySelectorAll(".reveal");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealNodes.forEach((node) => observer.observe(node));
  }

  /* ---------------------------------------------------------------
     Category carousel
     --------------------------------------------------------------- */
  const track = document.getElementById("catTrack");
  const prevBtn = document.getElementById("prevCat");
  const nextBtn = document.getElementById("nextCat");
  const searchInput = document.getElementById("catSearch");
  const emptyState = document.getElementById("catEmpty");

  const cards = Array.from(track.querySelectorAll(".cat-card"));

  const scrollStep = () => {
    const card = cards.find((item) => !item.classList.contains("is-hidden"));
    return card ? card.getBoundingClientRect().width + 16 : track.clientWidth * 0.8;
  };

  const updateArrows = () => {
    const maxScroll = track.scrollWidth - track.clientWidth;
    prevBtn.disabled = track.scrollLeft <= 4;
    nextBtn.disabled = maxScroll <= 4 || track.scrollLeft >= maxScroll - 4;
  };

  prevBtn.addEventListener("click", () => {
    track.scrollBy({ left: -scrollStep(), behavior: "smooth" });
  });

  nextBtn.addEventListener("click", () => {
    track.scrollBy({ left: scrollStep(), behavior: "smooth" });
  });

  track.addEventListener("scroll", updateArrows, { passive: true });
  window.addEventListener("resize", updateArrows);
  updateArrows();

  /* ---------------------------------------------------------------
     Catalog filter
     --------------------------------------------------------------- */
  searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLowerCase();
    let visible = 0;

    cards.forEach((card) => {
      const haystack = `${card.dataset.tags || ""} ${card.textContent}`.toLowerCase();
      const matches = !query || haystack.includes(query);
      card.classList.toggle("is-hidden", !matches);
      if (matches) visible += 1;
    });

    emptyState.hidden = visible !== 0;
    track.scrollLeft = 0;
    updateArrows();
  });

  /* ---------------------------------------------------------------
     Quiz
     --------------------------------------------------------------- */
  const quiz = document.getElementById("quiz");
  const quizPanel = quiz.querySelector(".quiz__panel");
  const quizSteps = Array.from(quiz.querySelectorAll(".quiz__step"));
  const quizDots = Array.from(quiz.querySelectorAll(".quiz__progress i"));
  const quizBack = document.getElementById("quizBack");
  const quizRestart = document.getElementById("quizRestart");
  const quizLink = document.getElementById("quizLink");
  const quizResultTitle = document.getElementById("quizResultTitle");
  const quizResultText = document.getElementById("quizResultText");
  const openers = document.querySelectorAll("[data-open-quiz]");

  const TELEGRAM_URL = "https://t.me/Smooke_Shop_Anapa";
  const answers = {};
  let currentStep = 0;
  let lastFocused = null;

  const recommendation = () => {
    const { goal, exp, budget } = answers;

    if (goal === "liquid") {
      return {
        title: "Жидкость под ваш девайс",
        text: "Уточним тип девайса, крепость и вкус: подберём соль или щёлочь, от 10 до 60 мл. Подскажем, какие вкусы чаще берут и что точно зайдёт.",
        message: "Здравствуйте! Помогите подобрать жидкость под мой девайс: крепость и вкус.",
      };
    }

    if (goal === "hookah") {
      return {
        title: "Кальянный набор",
        text: "Соберём всё для вечера: табак, чашу, угли и аксессуары. Подскажем удачные сочетания и поможем не переплатить за лишнее.",
        message: "Здравствуйте! Помогите собрать кальянный набор: табак, чаша, угли.",
      };
    }

    if (exp === "new" && budget === "low") {
      return {
        title: "Одноразка",
        text: "Самый простой старт: ничего не нужно заправлять и менять. Подберём вкус и крепость, покажем, как пользоваться, и подскажем, когда пора менять.",
        message: "Здравствуйте! Хочу подобрать одноразку: первый раз, бюджет до 1 500 ₽.",
      };
    }

    if (exp === "new" && budget === "mid") {
      return {
        title: "Pod-система начального уровня",
        text: "Удобнее и выгоднее одноразок: заправляете любимую жидкость и меняете картридж. Подберём модель с простой заправкой и запасной картридж.",
        message: "Здравствуйте! Хочу подобрать pod-систему: первый раз, бюджет 1 500–3 000 ₽.",
      };
    }

    if (exp === "new" && budget === "high") {
      return {
        title: "Pod-система с запасом",
        text: "Более ёмкий аккумулятор, регулировка мощности и поддержка разных картриджей. Соберём комплект, чтобы не думать о зарядке весь день.",
        message: "Здравствуйте! Хочу подобрать pod-систему с запасом: бюджет 3 000 ₽+.",
      };
    }

    return {
      title: "Pod-система под ваш сценарий",
      text: "Расскажите, сколько парите и какие вкусы любите, — предложим модели с нужной мощностью, затяжкой и совместимыми картриджами.",
      message: "Здравствуйте! Помогите подобрать pod-систему под мой сценарий парения.",
    };
  };

  const telegramLink = (message) =>
    `${TELEGRAM_URL}?text=${encodeURIComponent(message)}`;

  const showStep = (step) => {
    currentStep = step;
    quizSteps.forEach((node, index) => {
      node.classList.toggle("is-active", index === step);
    });
    quizDots.forEach((dot, index) => {
      dot.classList.toggle("is-on", index <= Math.min(step, 2));
    });
    quizBack.hidden = step === 0 || step === 3;
  };

  const showResult = () => {
    const result = recommendation();
    quizResultTitle.textContent = result.title;
    quizResultText.textContent = result.text;
    quizLink.href = telegramLink(result.message);
    showStep(3);
    quizPanel.scrollTop = 0;
    quizLink.focus({ preventScroll: true });
  };

  const resetQuiz = () => {
    Object.keys(answers).forEach((key) => delete answers[key]);
    quiz.querySelectorAll(".quiz__option.is-selected").forEach((option) => {
      option.classList.remove("is-selected");
    });
    showStep(0);
  };

  const openQuiz = () => {
    lastFocused = document.activeElement;
    resetQuiz();
    quiz.hidden = false;
    body.classList.add("is-locked");
    const firstOption = quizSteps[0].querySelector(".quiz__option");
    if (firstOption) firstOption.focus({ preventScroll: true });
  };

  const closeQuiz = () => {
    quiz.hidden = true;
    body.classList.remove("is-locked");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus({ preventScroll: true });
    }
  };

  openers.forEach((button) => button.addEventListener("click", openQuiz));

  quiz.querySelectorAll("[data-close-quiz]").forEach((button) => {
    button.addEventListener("click", closeQuiz);
  });

  quiz.querySelectorAll(".quiz__option").forEach((option) => {
    option.addEventListener("click", () => {
      const key = option.dataset.key;
      const value = option.dataset.value;

      option.parentElement.querySelectorAll(".quiz__option").forEach((sibling) => {
        sibling.classList.toggle("is-selected", sibling === option);
      });

      answers[key] = value;

      if (key === "goal") {
        if (value !== "device") {
          delete answers.exp;
          delete answers.budget;
        }
        if (value === "device") {
          showStep(1);
          focusStep(1);
        } else {
          showResult();
        }
        return;
      }

      if (key === "exp") {
        showStep(2);
        focusStep(2);
        return;
      }

      if (key === "budget") {
        showResult();
      }
    });
  });

  function focusStep(step) {
    const node = quizSteps[step];
    if (!node) return;
    const option = node.querySelector(".quiz__option");
    if (option) option.focus({ preventScroll: true });
  }

  quizBack.addEventListener("click", () => {
    if (currentStep <= 0) return;
    const step = currentStep - 1;
    showStep(step);
    focusStep(step);
  });

  quizRestart.addEventListener("click", () => {
    resetQuiz();
    focusStep(0);
  });

  document.addEventListener("keydown", (event) => {
    if (quiz.hidden) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeQuiz();
      return;
    }

    if (event.key === "Tab") {
      const focusable = Array.from(
        quizPanel.querySelectorAll(
          'button:not([hidden]):not([disabled]), a[href], input, [tabindex]:not([tabindex="-1"])'
        )
      ).filter((node) => node.offsetParent !== null);

      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  /* ---------------------------------------------------------------
     Footer year
     --------------------------------------------------------------- */
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
