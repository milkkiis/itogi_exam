import { useEffect, useRef, useState } from 'react';
import {
  categories,
  imageUrl,
  profile,
  projects,
  type Category,
  type Project,
} from './data';
import ProjectModal from './components/ProjectModal';
import ContactForm from './components/ContactForm';
import Repositories from './components/Repositories';

const navigation = [
  ['home', 'Главная'],
  ['about', 'Обо мне'],
  ['projects', 'Проекты'],
  ['github', 'GitHub'],
  ['contact', 'Контакты'],
];

const skills = [
  'React',
  'TypeScript',
  'JavaScript',
  'HTML5',
  'CSS3',
  'CSS Grid',
  'Flexbox',
  'Vite',
  'REST API',
  'Swagger',
  'Docker',
  'EmailJS',
];

const facts = [
  ['1 год', 'опыта в инжиниринговой компании'],
  [`${projects.length} кейса`, 'от визитки до базы знаний'],
  ['React + TS', 'основной стек'],
  ['REST API', 'Swagger, Docker, Git'],
];

export default function App() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
  );
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState('home');
  const [selected, setSelected] = useState<Project | null>(null);
  const [copyStatus, setCopyStatus] = useState('');
  const [filter, setFilter] = useState<'all' | Category>('all');
  const progress = useRef<HTMLDivElement>(null);

  const visibleProjects =
    filter === 'all'
      ? projects
      : projects.filter((p) => p.category === filter);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch {
    }
  }, [theme]);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      if (progress.current) {
        const ratio =
          height > 0 ? Math.min(1, Math.max(0, window.scrollY / height)) : 0;
        progress.current.style.transform = `scaleX(${ratio})`;
      }
      frame = 0;
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      resize.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const reveal = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            reveal.unobserve(entry.target);
          }
        }),
      { threshold: 0.08 }
    );

    document.documentElement.classList.add('motion-ready');
    document
      .querySelectorAll('[data-reveal]')
      .forEach((node) => reveal.observe(node));

    const sections = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        }),
      { rootMargin: '-15% 0px -60% 0px' }
    );
    document
      .querySelectorAll('main section[id]')
      .forEach((node) => sections.observe(node));

    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenu(false);
    };
    const desktop = window.matchMedia('(min-width: 821px)');
    const closeOnDesktop = () => {
      if (desktop.matches) setMenu(false);
    };

    window.addEventListener('keydown', escape);
    desktop.addEventListener('change', closeOnDesktop);

    return () => {
      reveal.disconnect();
      sections.disconnect();
      document.documentElement.classList.remove('motion-ready');
      window.removeEventListener('keydown', escape);
      desktop.removeEventListener('change', closeOnDesktop);
    };
  }, []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopyStatus('Адрес скопирован.');
    } catch {
      setCopyStatus('Выделите и скопируйте адрес вручную.');
    }
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Перейти к содержимому
      </a>
      <div className="reading-progress" ref={progress} aria-hidden="true" />

      <header className="header">
        <div className="container header-inner">
          <a
            className="brand"
            href="#home"
            onClick={() => setMenu(false)}
            aria-label="На главную"
          >
            <span className="brand-mark" aria-hidden="true">✳</span>
            Front<span className="brand-light">folio</span>
            <span className="brand-period">.</span>
          </a>

          <nav
            id="main-nav"
            className={`navigation ${menu ? 'open' : ''}`}
            aria-label="Основная навигация"
          >
            {navigation.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className={active === id ? 'active' : ''}
                aria-current={active === id ? 'location' : undefined}
                onClick={() => setMenu(false)}
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <button
              className="icon-button theme-button"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              aria-label={
                theme === 'light'
                  ? 'Включить тёмную тему'
                  : 'Включить светлую тему'
              }
            >
              <span aria-hidden="true">{theme === 'light' ? '☾' : '☀'}</span>
            </button>
            <button
              className="icon-button menu-toggle"
              aria-expanded={menu}
              aria-controls="main-nav"
              aria-label={menu ? 'Закрыть меню' : 'Открыть меню'}
              onClick={() => setMenu(!menu)}
            >
              {menu ? '×' : '☰'}
            </button>
          </div>
        </div>
      </header>

      <main id="main">
        <section
          id="home"
          className="hero container"
          aria-labelledby="hero-title"
        >
          <div className="hero-copy">
            <div className="hero-badge">
              <span className="status-dot" /> FRONTEND / CREATIVE MIND
            </div>
            <p className="hello">
              Привет, я {profile.name}
            </p>
            <h1 id="hero-title">
              Превращаю макеты
              <br />
              в{' '}
              <span className="title-accent">
                рабочие
                <svg
                  viewBox="0 0 550 24"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path d="M5 17 Q240 -4 545 10 M12 23 Q290 4 500 18" />
                </svg>
              </span>{' '}
              интерфейсы<span className="title-dot">.</span>
            </h1>
            <p className="hero-description">{profile.about}</p>
            <div className="actions">
              <a className="button" href="#projects">
                Смотреть проекты <span aria-hidden="true">↗</span>
              </a>
              <a className="button secondary" href="#contact">
                Давайте знакомиться
              </a>
            </div>
            <div className="hero-caption">
              <span className="mini-orbit" aria-hidden="true">✳</span>
              <span>
                Внимание к деталям.
                <br />
                От первого экрана до последнего клика.
              </span>
            </div>
          </div>

          <div
            className="hero-art"
            aria-label="Декоративная композиция"
          >
            <div className="ui-card" aria-hidden="true">
              <div className="ui-head">
                <span>UI kit · v1.0</span>
                <b>↗</b>
              </div>
              <div className="ui-row">
                <span className="ui-btn">Кнопка</span>
                <span className="ui-btn ghost">Ещё</span>
              </div>
              <div className="ui-row">
                <span className="ui-switch" />
                <span>Тёмная тема</span>
              </div>
              <div className="ui-bar">
                <span>Адаптивность · 100%</span>
                <div>
                  <i />
                </div>
              </div>
              <div className="ui-chips">
                <span>React</span>
                <span>TS</span>
                <span>Vite</span>
              </div>
            </div>

            <div className="code-card" aria-hidden="true">
              <div className="code-bar">
                <div className="window-dots">
                  <i />
                  <i />
                  <i />
                </div>
                <span>App.tsx</span>
              </div>
              <div className="code-body">
                <span className="line">
                  <span className="t-k">const</span>{' '}
                  <span className="t-f">Me</span>{' '}
                  <span className="t-p">= () =&gt; (</span>
                </span>
                <span className="line i1">
                  <span className="t-p">&lt;</span>
                  <span className="t-f">Interface</span>
                </span>
                <span className="line i2">
                  <span className="t-a">from</span>
                  <span className="t-p">=</span>
                  <span className="t-s">&quot;макет&quot;</span>
                </span>
                <span className="line i2">
                  <span className="t-a">to</span>
                  <span className="t-p">=</span>
                  <span className="t-s">&quot;рабочий&quot;</span>
                </span>
                <span className="line i2">
                  <span className="t-a">care</span>
                  <span className="t-p">{'={'}</span>
                  <span className="t-n">100</span>
                  <span className="t-p">{'}'}</span>
                </span>
                <span className="line i1">
                  <span className="t-p">/&gt;</span>
                </span>
                <span className="line">
                  <span className="t-p">);</span>
                </span>
              </div>
            </div>

            <div className="deploy-pill" aria-hidden="true">
              <span className="status-dot" /> build passed
            </div>
            <span className="spark spark-one" aria-hidden="true">✳</span>
            <div className="round-stamp" aria-hidden="true">
              <span>IDEAS INTO</span>
              <b>↗</b>
              <span>INTERFACES</span>
            </div>
          </div>

          <a href="#about" className="scroll-hint">
            <span aria-hidden="true">↓</span> Ниже — больше интересного
          </a>
        </section>

        <section className="facts container" aria-label="Коротко обо мне">
          {facts.map(([value, label]) => (
            <div className="fact" key={value} data-reveal>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </section>

        <div className="container">
          <section id="about" className="section" aria-labelledby="about-title">
            <div className="section-heading" data-reveal>
              <div>
                <p className="eyebrow">
                  <span>01</span> ОБО МНЕ
                </p>
                <h2 id="about-title">
                  Расту вместе
                  <br />
                  с <span>каждым проектом.</span>
                </h2>
              </div>
              <span className="section-doodle" aria-hidden="true">✳</span>
            </div>

            <div className="about-grid">
              <div className="about-story" data-reveal>
                <p className="large-copy">{profile.about}</p>
                <div className="detail-row">
                  <span>01 / ОПЫТ</span>
                  <div>
                    <h3>Практика и решения</h3>
                    <p>{profile.experience}</p>
                  </div>
                </div>
                <div className="detail-row">
                  <span>02 / ОБУЧЕНИЕ</span>
                  <div>
                    <h3>Всегда есть что изучить</h3>
                    <p>{profile.education}</p>
                  </div>
                </div>
              </div>

              <aside className="toolbox" data-reveal>
                <div className="toolbox-top">
                  <span className="eyebrow">МОЙ НАБОР ИНСТРУМЕНТОВ</span>
                  <span aria-hidden="true">↗</span>
                </div>
                <h3>
                  Хорошие идеи.
                  <br />
                  Подходящие технологии.
                </h3>
                <div className="skill-grid">
                  {skills.map((skill, i) => (
                    <span key={skill}>
                      <small>{String(i + 1).padStart(2, '0')}</small>
                      {skill}
                    </span>
                  ))}
                </div>
              </aside>
            </div>
          </section>

          <section
            id="projects"
            className="section"
            aria-labelledby="projects-title"
          >
            <div className="section-heading" data-reveal>
              <div>
                <p className="eyebrow">
                  <span>02</span> ИЗБРАННЫЕ РАБОТЫ
                </p>
                <h2 id="projects-title">
                  Из «а что, если»
                  <br />
                  <span>в «вот как работает».</span>
                </h2>
              </div>
              <span className="count-pill">
                {String(visibleProjects.length).padStart(2, '0')} кейса
              </span>
            </div>

            <div
              className="filters"
              role="group"
              aria-label="Фильтр проектов по категориям"
            >
              {(['all', ...categories] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`filter-chip ${filter === c ? 'active' : ''}`}
                  aria-pressed={filter === c}
                  onClick={() => setFilter(c)}
                >
                  {c === 'all' ? 'Все' : c}
                  <small>
                    {c === 'all'
                      ? projects.length
                      : projects.filter((p) => p.category === c).length}
                  </small>
                </button>
              ))}
            </div>

            <div className="project-grid" aria-live="polite">
              {visibleProjects.map((project, index) => (
                <article
                  className="project-card is-visible"
                  key={project.id}
                  data-reveal
                >
                  <button
                    className="project-image"
                    onClick={() => setSelected(project)}
                    aria-label={`Открыть проект ${project.title}`}
                  >
                    <span className="project-number" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <img
                      src={imageUrl(project.images[0])}
                      loading="lazy"
                      alt={`Демонстрационный интерфейс ${project.title}`}
                    />
                    <span className="project-open" aria-hidden="true">↗</span>
                  </button>

                  <div className="project-info">
                    <div className="project-heading">
                      <span className="project-category">
                        {project.category}
                      </span>
                      <h3>{project.title}</h3>
                    </div>
                    <p>{project.description}</p>
                    <div className="tags">
                      {project.stack.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                    <div className="project-footer">
                      <button
                        className="text-button"
                        onClick={() => setSelected(project)}
                      >
                        Подробнее о проекте <span aria-hidden="true">↗</span>
                      </button>
                      {project.github && (
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noreferrer"
                          className="text-button"
                        >
                          GitHub ↗
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <Repositories />

          <section
            id="contact"
            className="section contact-section"
            aria-labelledby="contact-title"
          >
            <div className="contact-panel">
              <div className="contact-copy">
                <p className="eyebrow">
                  <span>04</span> КОНТАКТЫ
                </p>
                <h2 id="contact-title">
                  Кажется, у нас
                  <br />
                  есть о чём
                  <br />
                  <span>поговорить.</span>
                </h2>
                <p className="muted">
                  Есть идея, задача или предложение? Расскажите — начнём с
                  простого «привет».
                </p>
                <a className="email-link" href={`mailto:${profile.email}`}>
                  {profile.email} ↗
                </a>
                <button className="text-button copy-button" onClick={copyEmail}>
                  Копировать email
                </button>
                <p className="fine copy-status" role="status">
                  {copyStatus}
                </p>
                <div className="socials">
                  {profile.github && (
                    <a href={profile.github} target="_blank" rel="noreferrer">
                      GitHub ↗
                    </a>
                  )}
                  {profile.telegram && (
                    <a href={profile.telegram} target="_blank" rel="noreferrer">
                      Telegram ↗
                    </a>
                  )}
                </div>
                <span className="contact-flower" aria-hidden="true">✳</span>
              </div>
              <ContactForm />
            </div>
          </section>
        </div>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <a className="brand" href="#home">
            <span className="brand-mark" aria-hidden="true">✳</span>
            Front<span className="brand-light">folio</span>.
          </a>
          <span>
            © {new Date().getFullYear()} {profile.name}
            <small>Собрано с вниманием к деталям</small>
          </span>
          <a className="back-top" href="#home" aria-label="Вернуться наверх">
            ↑
          </a>
        </div>
      </footer>

      {selected && (
        <ProjectModal
          key={selected.id}
          project={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}