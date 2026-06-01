'use client'

import { useEffect, useRef, type ReactNode } from 'react'

interface ScrollAnimatorProps {
  children: ReactNode
  threshold?: number
  rootMargin?: string
}

export default function ScrollAnimator({
  children,
  threshold = 0.15,
  rootMargin = '0px 0px -40px 0px',
}: ScrollAnimatorProps) {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold, rootMargin }
    )

    const targets = root.querySelectorAll('.fade-up')
    targets.forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [threshold, rootMargin])

  return <div ref={rootRef}>{children}</div>
}
