import type { ReactNode } from "react";
import { useState } from "react";

export type DashboardPreviewSlide = {
  title: string;
  description: string;
  buttonText: string;
  iconSrc: string;
  onOpen: () => void;
  preview: ReactNode;
};

type DashboardPreviewCarouselProps = {
  slides: DashboardPreviewSlide[];
};

const getPreviousIndex = (currentIndex: number, total: number): number => {
  if (currentIndex === 0) {
    return total - 1;
  }

  return currentIndex - 1;
};

const getNextIndex = (currentIndex: number, total: number): number => {
  if (currentIndex === total - 1) {
    return 0;
  }

  return currentIndex + 1;
};

export function DashboardPreviewCarousel({
  slides,
}: DashboardPreviewCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const activeSlide = slides[activeIndex];

  const showPreviousSlide = () => {
    setActiveIndex((current) => getPreviousIndex(current, slides.length));
  };

  const showNextSlide = () => {
    setActiveIndex((current) => getNextIndex(current, slides.length));
  };

  return (
    <section className="dashboard-preview-carousel">
      <button
        className="dashboard-preview-arrow"
        type="button"
        aria-label="Prethodna kartica"
        onClick={showPreviousSlide}
      >
        ‹
      </button>

      <article className="dashboard-preview-card">
        <div className="dashboard-preview-content">
          <div className="dashboard-preview-text">
            <div className="dashboard-preview-slide-icon">
              <img src={activeSlide.iconSrc} alt="" />
            </div>

            <h2>{activeSlide.title}</h2>
            <p>{activeSlide.description}</p>
          </div>

          <div className="dashboard-preview-window">{activeSlide.preview}</div>

          <button
            className="card-btn dashboard-preview-open-btn"
            type="button"
            onClick={activeSlide.onOpen}
          >
            {activeSlide.buttonText}
          </button>
        </div>

        <div className="dashboard-preview-indicators">
          {slides.map((slide, index) => (
            <button
              className={
                index === activeIndex
                  ? "dashboard-preview-indicator dashboard-preview-indicator-active"
                  : "dashboard-preview-indicator"
              }
              type="button"
              aria-label={`Prikaži karticu ${slide.title}`}
              key={slide.title}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>
      </article>

      <button
        className="dashboard-preview-arrow"
        type="button"
        aria-label="Sledeća kartica"
        onClick={showNextSlide}
      >
        ›
      </button>
    </section>
  );
}
