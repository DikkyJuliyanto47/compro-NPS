'use client'

import { useRef, useState, useEffect, useCallback } from 'react'
import type { Project } from '@/app/lib/types'
import { sanitizeHtml } from '@/app/lib/sanitize'

interface ProjectCarouselProps {
  projects: Project[]
}

export default function ProjectCarousel({ projects }: ProjectCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [visibleCount, setVisibleCount] = useState(3)
  const [isAtStart, setIsAtStart] = useState(true)
  const [isAtEnd, setIsAtEnd] = useState(false)

  // Determine visible count based on viewport
  useEffect(() => {
    const computeVisible = () => {
      const w = window.innerWidth
      if (w > 920) setVisibleCount(3)
      else if (w > 600) setVisibleCount(2)
      else setVisibleCount(1)
    }

    computeVisible()
    window.addEventListener('resize', computeVisible)
    return () => window.removeEventListener('resize', computeVisible)
  }, [])

  const total = projects.length
  const maxIndex = Math.max(0, total - visibleCount)
  const dotCount = Math.max(1, Math.ceil(total / visibleCount))

  // Sync current index with scroll position
  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    const handleScroll = () => {
      const cardWidth =
        (track.querySelector('.project-card') as HTMLElement)?.offsetWidth ?? 0
      const gap = 20
      const itemWidth = cardWidth + gap
      const idx = Math.round(track.scrollLeft / itemWidth)
      const clamped = Math.max(0, Math.min(idx, maxIndex))
      setCurrentIndex(clamped)
      setIsAtStart(track.scrollLeft <= 10)
      setIsAtEnd(track.scrollLeft >= track.scrollWidth - track.clientWidth - 10)
    }

    track.addEventListener('scroll', handleScroll, { passive: true })
    // Initial check
    handleScroll()

    return () => track.removeEventListener('scroll', handleScroll)
  }, [maxIndex])

  const scrollTo = useCallback(
    (index: number) => {
      const track = trackRef.current
      if (!track) return

      const card = track.querySelector('.project-card') as HTMLElement
      if (!card) return

      const cardWidth = card.offsetWidth
      const gap = 20
      const itemWidth = cardWidth + gap
      const clamped = Math.max(0, Math.min(index, maxIndex))
      track.scrollTo({ left: clamped * itemWidth, behavior: 'smooth' })
      setCurrentIndex(clamped)
    },
    [maxIndex]
  )

  const goPrev = useCallback(() => {
    scrollTo(currentIndex - 1)
  }, [currentIndex, scrollTo])

  const goNext = useCallback(() => {
    scrollTo(currentIndex + 1)
  }, [currentIndex, scrollTo])

  const goToDot = useCallback(
    (dotIdx: number) => {
      scrollTo(dotIdx * visibleCount)
    },
    [scrollTo, visibleCount]
  )

  if (total === 0) {
    return (
      <div className="text-center py-12 text-muted">
        No projects to display.
      </div>
    )
  }

  return (
    <div className="carousel-wrap">
      <div className="carousel-track" ref={trackRef}>
        {projects.map((project) => (
          <div key={project.id} className="project-card fade-up">
            <div className="card-img">
              <svg
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke="rgba(255,255,255,0.3)"
                strokeWidth="1.5"
              >
                <path d="M3 21h18M3 21V3l6 6 4-4 8 8v8" />
                <path d="M3 21l6-6 4 4 8-8" />
              </svg>
            </div>
            <div className="card-body">
              {project.projectCategory && (
                <div className="card-tag">{project.projectCategory}</div>
              )}
              <h4>{project.projectName}</h4>
              <div className="prose" dangerouslySetInnerHTML={{ __html: sanitizeHtml(project.description) }} />
            </div>
          </div>
        ))}
      </div>

      {total > visibleCount && (
        <div className="carousel-nav">
          <button
            className="carousel-arrow"
            onClick={goPrev}
            disabled={isAtStart}
            aria-label="Previous project"
          >
            &larr;
          </button>

          <div className="carousel-dots">
            {Array.from({ length: dotCount }, (_, i) => (
              <button
                key={i}
                className={`carousel-dot${currentIndex >= i * visibleCount && currentIndex < (i + 1) * visibleCount ? ' active' : ''}`}
                onClick={() => goToDot(i)}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>

          <button
            className="carousel-arrow"
            onClick={goNext}
            disabled={isAtEnd}
            aria-label="Next project"
          >
            &rarr;
          </button>
        </div>
      )}
    </div>
  )
}
