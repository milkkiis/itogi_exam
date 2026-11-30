import { useEffect, useState } from 'react';
import { profile } from '../data';

type Repo = {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
};

function isRepo(value: unknown): value is Repo {
  if (!value || typeof value !== 'object') return false;
  const r = value as Record<string, unknown>;
  return (
    typeof r.id === 'number' &&
    typeof r.name === 'string' &&
    typeof r.html_url === 'string' &&
    r.html_url.startsWith('https://github.com/') &&
    (r.description === null || typeof r.description === 'string') &&
    (r.language === null || typeof r.language === 'string') &&
    typeof r.stargazers_count === 'number'
  );
}

const fallbackUsername =
  profile.github.split('/').filter(Boolean).pop() ?? '';

export default function Repositories() {
  const username = (
    import.meta.env.VITE_GITHUB_USERNAME || fallbackUsername
  ).trim();
  const [repos, setRepos] = useState<Repo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!username) return;
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError('');
    const timeout = window.setTimeout(() => controller.abort(), 15000);

    (async () => {
      try {
        const response = await fetch(
          `https://api.github.com/users/${encodeURIComponent(
            username
          )}/repos?sort=updated&per_page=6&type=owner`,
          {
            signal: controller.signal,
            headers: { Accept: 'application/vnd.github+json' },
          }
        );
        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? 'Пользователь GitHub не найден.'
              : response.status === 403 || response.status === 429
              ? 'Лимит GitHub API исчерпан. Попробуйте позже.'
              : 'Не удалось загрузить репозитории.'
          );
        }
        const data: unknown = await response.json();
        if (!Array.isArray(data) || !data.every(isRepo)) {
          throw new Error('GitHub вернул данные неизвестного формата.');
        }
        if (active) setRepos(data);
      } catch (e) {
        if (active) {
          setError(
            controller.signal.aborted
              ? 'Время ожидания истекло. Попробуйте снова.'
              : e instanceof Error
              ? e.message
              : 'Ошибка сети.'
          );
        }
      } finally {
        clearTimeout(timeout);
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [username, attempt]);

  return (
    <section
      className="section"
      id="github"
      aria-labelledby="github-title"
    >
      <div className="section-heading" data-reveal>
        <div>
          <p className="eyebrow">
            <span>03</span> OPEN SOURCE
          </p>
          <h2 id="github-title">
            Код в <span>открытом доступе.</span>
          </h2>
        </div>
        <span className="count-pill">GitHub REST API</span>
      </div>

      <div aria-live="polite" aria-busy={loading}>
        {loading ? (
          <p className="notice">Загружаем репозитории…</p>
        ) : error ? (
          <div className="notice error" role="alert">
            <p>{error}</p>
            <button
              className="button secondary"
              onClick={() => setAttempt((n) => n + 1)}
            >
              Повторить
            </button>
          </div>
        ) : repos.length ? (
          <div className="repo-grid">
            {repos.map((r) => (
              <a
                className="repo-card"
                key={r.id}
                href={r.html_url}
                target="_blank"
                rel="noreferrer"
              >
                <h3>{r.name} ↗</h3>
                <p>{r.description || 'Описание пока не добавлено.'}</p>
                <div className="repo-meta">
                  <span>{r.language || 'Без языка'}</span>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <p className="notice">Публичных репозиториев пока нет.</p>
        )}
      </div>
    </section>
  );
}