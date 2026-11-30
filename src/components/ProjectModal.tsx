import { useEffect, useRef, useState } from 'react';
import { imageUrl, type Project } from '../data';

type ProjectModalProps = {
  project: Project;
  onClose: () => void;
};

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;

    dialog?.showModal();
    document.body.style.overflow = 'hidden';

    return () => {
      dialog?.close();
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);

  const move = (step: number) =>
    setSlide(
      (n) => (n + step + project.images.length) % project.images.length
    );

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="project-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-inner">
        <button
          autoFocus
          className="icon-button close"
          onClick={onClose}
          aria-label="Закрыть проект"
        >
          ×
        </button>

        <div
          className="slider"
          role="region"
          aria-label="Изображения проекта"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') move(1);
            if (e.key === 'ArrowLeft') move(-1);
          }}
        >
          <img
            src={imageUrl(project.images[slide])}
            alt={`${project.title}: демонстрационный экран ${slide + 1}`}
          />
          <div className="slider-controls">
            <button
              className="icon-button"
              onClick={() => move(-1)}
              aria-label="Предыдущий слайд"
            >
              ←
            </button>
            <span aria-live="polite">
              {slide + 1} / {project.images.length}
            </span>
            <button
              className="icon-button"
              onClick={() => move(1)}
              aria-label="Следующий слайд"
            >
              →
            </button>
          </div>
        </div>

        <h2 id="project-title">{project.title}</h2>
        <p>{project.details}</p>

        <div className="tags">
          {project.stack.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>

        <div className="actions">
          {project.github && (
            <a
              className="button secondary"
              href={project.github}
              target="_blank"
              rel="noreferrer"
            >
              GitHub ↗
            </a>
          )}
          {project.demo && (
            <a
              className="button"
              href={project.demo}
              target="_blank"
              rel="noreferrer"
            >
              Открыть сайт ↗
            </a>
          )}
          {!project.github && !project.demo && (
            <p className="muted">
              Проект развёрнут во внутренней сети компании и недоступен публично.
            </p>
          )}
        </div>
      </div>
    </dialog>
  );
}