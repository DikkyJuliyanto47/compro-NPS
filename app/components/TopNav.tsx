'use client'

import { useState, useEffect } from 'react'

export default function TopNav() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToContact = () => {
    const el = document.querySelector('#contact')
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 80
      window.scrollTo({ top, behavior: 'smooth' })
    }
    setMenuOpen(false)
  }

  const toggleMenu = () => setMenuOpen((prev) => !prev)

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const href = e.currentTarget.getAttribute('href')
    if (!href || !href.startsWith('#')) return
    const target = document.querySelector(href)
    if (target) {
      e.preventDefault()
      const top = target.getBoundingClientRect().top + window.scrollY - 80
      window.scrollTo({ top, behavior: 'smooth' })
    }
    setMenuOpen(false)
  }

  return (
    <header className={`topnav ${scrolled ? 'scrolled' : ''}`} id="topnav">
      <div className="container topnav-inner">
        <a href="#hero" className="logo">
          <div className="logo-mark">NPS</div>
          <div className="logo-text">
            PT. Nusa Pratama Sejahtera
            <small>Engineering · Maritime · Industrial</small>
          </div>
        </a>
        <nav className={menuOpen ? 'open' : ''}>
          <a href="#about" onClick={handleNavClick}>About</a>
          <a href="#services" onClick={handleNavClick}>Services</a>
          <a href="#advantages" onClick={handleNavClick}>Why Us</a>
          <a href="#projects" onClick={handleNavClick}>Projects</a>
          <a href="#process" onClick={handleNavClick}>Process</a>
          <a href="#contact" onClick={handleNavClick}>Contact</a>
          <button className="btn-nav-cta" onClick={scrollToContact}>Request Consultation</button>
        </nav>
        <button className="nav-toggle" onClick={toggleMenu} aria-label="Toggle menu">
          <span></span><span></span><span></span>
        </button>
      </div>
    </header>
  )
}
