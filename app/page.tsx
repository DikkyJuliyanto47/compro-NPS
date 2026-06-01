'use client'

import { useEffect } from 'react'
import TopNav from '@/app/components/TopNav'
import PageFooter from '@/app/components/PageFooter'

export default function Home() {
  useEffect(() => {
    // ─── Sticky nav on scroll ───
    const nav = document.getElementById('topnav')
    const handleScroll = () => {
      if (nav) nav.classList.toggle('scrolled', window.scrollY > 60)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })

    // ─── Smooth scroll for anchor links ───
    const handleAnchorClick = (e: MouseEvent) => {
      const a = e.currentTarget as HTMLAnchorElement
      const href = a.getAttribute('href')
      if (!href || !href.startsWith('#')) return
      const target = document.querySelector(href)
      if (target) {
        e.preventDefault()
        const top = target.getBoundingClientRect().top + window.scrollY - 80
        window.scrollTo({ top, behavior: 'smooth' })
      }
    }
    const anchors = document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')
    anchors.forEach((a) => a.addEventListener('click', handleAnchorClick))

    // ─── Intersection Observer — fade-up ───
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view')
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    )
    document.querySelectorAll('.fade-up').forEach((el) => observer.observe(el))

    // ─── Animated counters ───
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement
          if (entry.isIntersecting && !el.dataset.counted) {
            el.dataset.counted = 'true'
            const target = parseInt(el.dataset.target || '0')
            const duration = 2000
            const start = performance.now()
            const step = (now: number) => {
              const elapsed = now - start
              const progress = Math.min(elapsed / duration, 1)
              const eased = 1 - Math.pow(1 - progress, 3)
              el.textContent = String(Math.floor(eased * target))
              if (progress < 1) requestAnimationFrame(step)
              else el.textContent = String(target)
            }
            requestAnimationFrame(step)
          }
        })
      },
      { threshold: 0.5 }
    )
    document.querySelectorAll('.counter').forEach((el) => counterObserver.observe(el))

    // ─── Project carousel ───
    let carouselIndex = 0
    const track = document.getElementById('projectTrack')
    const dotsContainer = document.getElementById('carouselDots')

    function updateCarousel() {
      if (!track || !dotsContainer) return
      const cards = track.querySelectorAll<HTMLElement>('.project-card')
      const total = cards.length
      const visible = window.innerWidth > 920 ? 3 : window.innerWidth > 600 ? 2 : 1
      const maxIndex = Math.max(0, total - visible)
      carouselIndex = Math.max(0, Math.min(carouselIndex, maxIndex))

      const cardWidth = (track.querySelector<HTMLElement>('.project-card')?.offsetWidth || 0) + 20
      track.scrollTo({ left: carouselIndex * cardWidth, behavior: 'smooth' })

      const dotCount = Math.ceil(total / visible)
      dotsContainer.innerHTML = ''
      for (let i = 0; i < dotCount; i++) {
        const dot = document.createElement('button')
        dot.className = 'carousel-dot' + (i === carouselIndex ? ' active' : '')
        dot.onclick = () => {
          carouselIndex = i
          updateCarousel()
        }
        dotsContainer.appendChild(dot)
      }
    }

    // @ts-ignore - attach to window for inline onclick
    window.scrollCarousel = (dir: number) => {
      carouselIndex += dir
      updateCarousel()
    }

    let carouselResizeTimer: ReturnType<typeof setTimeout>
    window.addEventListener('resize', () => {
      clearTimeout(carouselResizeTimer)
      carouselResizeTimer = setTimeout(updateCarousel, 200)
    })

    setTimeout(updateCarousel, 300)

    return () => {
      window.removeEventListener('scroll', handleScroll)
      anchors.forEach((a) => a.removeEventListener('click', handleAnchorClick))
      observer.disconnect()
      counterObserver.disconnect()
    }
  }, [])

  return (
    <>
      <TopNav />

      <main>
        {/* ─── Hero ─── */}
        <section className="hero" id="hero">
          <div className="hero-grid"></div>
          <div className="hero-circle hero-circle-1"></div>
          <div className="hero-circle hero-circle-2"></div>
          <div className="hero-line hero-line-1"></div>
          <div className="hero-line hero-line-2"></div>
          <div className="hero-line hero-line-3"></div>
          <div className="hero-line hero-line-4"></div>
          <div className="hero-content">
            <div className="hero-badge"><span>&#9679;</span> Engineering Excellence Since 2009</div>
            <h1>Engineering Solutions for <em>Maritime &amp; Industrial</em> Industries</h1>
            <p>Delivering reliable engineering services — piping &amp; mechanical, steel structures, electrical systems, and technical solutions — with professional standards and industry expertise across shipbuilding, offshore, and industrial sectors.</p>
            <div className="hero-cta">
              <a className="btn btn-primary" href="#contact">Request a Consultation</a>
              <a className="btn btn-secondary" href="#services">View Our Services</a>
            </div>
          </div>
          <div className="hero-scroll">
            <span>Scroll</span>
            <div className="hero-scroll-line"></div>
          </div>
        </section>

        {/* ─── About ─── */}
        <section className="section" id="about">
          <div className="container">
            <div className="about-grid fade-up">
              <div className="about-visual">
                <div className="about-visual-grid"></div>
                <svg className="about-visual-svg" viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M50 250 L50 100 L150 50 L250 80 L350 40 L350 200 L250 240 L150 200 Z" stroke="white" strokeWidth="1.5" fill="none" />
                  <circle cx="180" cy="140" r="30" stroke="white" strokeWidth="1" fill="none" />
                  <circle cx="180" cy="140" r="15" stroke="white" strokeWidth="0.5" fill="none" />
                  <path d="M180 110 L180 170 M150 140 L210 140" stroke="white" strokeWidth="0.5" fill="none" />
                  <path d="M250 80 L320 30 L320 100 Z" stroke="white" strokeWidth="0.8" fill="none" />
                  <path d="M50 200 L100 180 L150 200 L200 180 L250 200 L300 180 L350 200" stroke="rgba(0,166,81,0.5)" strokeWidth="1" fill="none" strokeDasharray="4 3" />
                  <rect x="60" y="220" width="280" height="20" rx="3" stroke="white" strokeWidth="0.5" fill="none" />
                  <path d="M80 230 L120 230 M160 230 L200 230 M240 230 L280 230 M320 230 L340 230" stroke="rgba(255,255,255,0.3)" strokeWidth="0.5" />
                  <text x="50" y="280" fill="rgba(255,255,255,0.4)" fontSize="8" fontFamily="monospace">ISO 9001:2015</text>
                  <text x="250" y="280" fill="rgba(255,255,255,0.4)" fontSize="8" fontFamily="monospace">OHSAS 18001</text>
                  <circle cx="370" cy="50" r="20" stroke="rgba(0,166,81,0.3)" strokeWidth="1" fill="none" />
                  <circle cx="370" cy="50" r="10" fill="rgba(0,166,81,0.1)" />
                </svg>
                <div className="about-visual-badge">
                  <strong>15+</strong>
                  <span>Years of Engineering Excellence</span>
                </div>
              </div>
              <div className="about-text">
                <p className="section-label">About NPS</p>
                <h3>Trusted Engineering Partner for Maritime &amp; Industrial Sectors</h3>
                <p>PT. Nusa Pratama Sejahtera is a professional engineering company specializing in integrated solutions for shipbuilding, offshore, marine, and industrial sectors. From design and fabrication to installation and maintenance, we deliver end-to-end project support backed by experienced engineers and industry-certified processes.</p>
                <p>Our team combines deep technical expertise with a commitment to safety, quality, and operational excellence. We serve leading shipyards, industrial plants, and offshore operators across Indonesia, ensuring every project meets the highest industry standards.</p>
                <div className="about-stats">
                  <div>
                    <div className="about-stat-num">150+</div>
                    <div className="about-stat-label">Projects Completed</div>
                  </div>
                  <div>
                    <div className="about-stat-num">50+</div>
                    <div className="about-stat-label">Engineering Team</div>
                  </div>
                  <div>
                    <div className="about-stat-num">98%</div>
                    <div className="about-stat-label">On-Time Delivery</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Stats Bar ─── */}
        <section className="section section-dark" id="stats">
          <div className="container">
            <div className="stats-row">
              <div className="stat-item fade-up">
                <div className="stat-num"><span className="counter" data-target="15">0</span><span className="suffix">+</span></div>
                <div className="stat-label">Years of Industry Experience</div>
              </div>
              <div className="stat-item fade-up">
                <div className="stat-num"><span className="counter" data-target="150">0</span><span className="suffix">+</span></div>
                <div className="stat-label">Projects Successfully Delivered</div>
              </div>
              <div className="stat-item fade-up">
                <div className="stat-num"><span className="counter" data-target="50">0</span><span className="suffix">+</span></div>
                <div className="stat-label">Skilled Engineering Professionals</div>
              </div>
              <div className="stat-item fade-up">
                <div className="stat-num"><span className="counter" data-target="12">0</span><span className="suffix">+</span></div>
                <div className="stat-label">Industry Certifications &amp; Accreditations</div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Services ─── */}
        <section className="section section-gray" id="services">
          <div className="container">
            <div className="section-head section-head-center fade-up">
              <p className="section-label">Our Services</p>
              <h2 className="section-title">Comprehensive Engineering Capabilities</h2>
              <p className="section-desc">We deliver integrated engineering solutions across five core disciplines, serving maritime, offshore, and industrial clients with professional standards and technical excellence.</p>
            </div>
            <div className="services-grid">
              <div className="service-card fade-up">
                <div className="service-card-icon green">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 12 L7 12 L7 20 L2 20 Z" /><path d="M7 12 L14 12 L14 20 L7 20 Z" /><path d="M14 8 L21 8 L21 20 L14 20 Z" /><path d="M2 20 L21 20" /></svg>
                </div>
                <h3>Piping &amp; Mechanical</h3>
                <p>Design, fabrication, installation, testing, and maintenance of industrial piping systems and mechanical equipment for shipbuilding, offshore platforms, and processing plants.</p>
              </div>
              <div className="service-card fade-up">
                <div className="service-card-icon navy">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M12 3 L12 21 M3 12 L21 12" /></svg>
                </div>
                <h3>Steel Structure</h3>
                <p>Structural steel fabrication, erection, modification, and reinforcement works for industrial facilities, shipyard infrastructure, warehouses, and offshore structures.</p>
              </div>
              <div className="service-card fade-up">
                <div className="service-card-icon gold">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2 L4 7 L4 17 L12 22 L20 17 L20 7 Z" /><path d="M12 12 L20 7 M12 12 L4 7 M12 12 L12 22" /><path d="M8 9.5 L16 4.5" /></svg>
                </div>
                <h3>Electrical Engineering</h3>
                <p>Electrical installation, panel systems, cable routing, power distribution, control systems, and comprehensive maintenance services for industrial and marine applications.</p>
              </div>
              <div className="service-card fade-up">
                <div className="service-card-icon teal">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M12 7 L12 12 L15 15" /><path d="M7 3 L5 5" /><path d="M17 3 L19 5" /></svg>
                </div>
                <h3>General Engineering</h3>
                <p>Engineering consultation, project management, technical studies, feasibility assessments, and customized industrial solutions tailored to client requirements.</p>
              </div>
              <div className="service-card fade-up">
                <div className="service-card-icon slate">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 002 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" /><path d="M12 22V12" /><path d="M12 12L2.5 7.5" /><path d="M12 12l9.5-4.5" /></svg>
                </div>
                <h3>Trading Services</h3>
                <p>Procurement and supply of industrial equipment, marine spare parts, engineering materials, and specialized components with reliable sourcing and timely delivery.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Advantages ─── */}
        <section className="section" id="advantages">
          <div className="container">
            <div className="section-head section-head-center fade-up">
              <p className="section-label">Why Choose NPS</p>
              <h2 className="section-title">Built on Expertise, Driven by Quality</h2>
              <p className="section-desc">We differentiate ourselves through technical depth, safety culture, and an unwavering commitment to delivering engineering excellence on every project.</p>
            </div>
            <div className="adv-grid">
              <div className="adv-item fade-up">
                <div className="adv-check">&check;</div>
                <div>
                  <h4>Experienced Engineering Team</h4>
                  <p>Decades of combined experience across piping, structural, electrical, and mechanical disciplines, delivering complex projects with precision and reliability.</p>
                </div>
              </div>
              <div className="adv-item fade-up">
                <div className="adv-check">&check;</div>
                <div>
                  <h4>Industry-Compliant Standards</h4>
                  <p>All work adheres to international codes including ASME, ASTM, AWS, and ISO standards, with rigorous quality assurance protocols at every stage.</p>
                </div>
              </div>
              <div className="adv-item fade-up">
                <div className="adv-check">&check;</div>
                <div>
                  <h4>Maritime &amp; Offshore Expertise</h4>
                  <p>Deep specialization in shipbuilding, offshore platform engineering, and marine infrastructure projects with proven track record and technical authority.</p>
                </div>
              </div>
              <div className="adv-item fade-up">
                <div className="adv-check">&check;</div>
                <div>
                  <h4>Quality Assurance Focus</h4>
                  <p>Comprehensive QA/QC systems covering materials inspection, welding procedures, NDT testing, and documentation to ensure every deliverable meets specification.</p>
                </div>
              </div>
              <div className="adv-item fade-up">
                <div className="adv-check">&check;</div>
                <div>
                  <h4>Safety-Driven Operations</h4>
                  <p>Zero-incident culture with HSE management systems, regular safety training, hazard identification, and strict compliance with occupational safety regulations.</p>
                </div>
              </div>
              <div className="adv-item fade-up">
                <div className="adv-check">&check;</div>
                <div>
                  <h4>End-to-End Project Support</h4>
                  <p>From initial consultation and engineering design through fabrication, installation, commissioning, and ongoing maintenance — we deliver complete solutions.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Projects ─── */}
        <section className="section section-gray" id="projects">
          <div className="container">
            <div className="section-head section-head-center fade-up">
              <p className="section-label">Featured Projects</p>
              <h2 className="section-title">Delivering Excellence Across Industries</h2>
              <p className="section-desc">Showcasing completed projects in shipbuilding, piping systems, steel structures, industrial maintenance, and offshore facilities that demonstrate our technical capability and commitment to quality.</p>
            </div>
            <div className="carousel-wrap">
              <div className="carousel-track" id="projectTrack">
                <div className="project-card fade-up">
                  <div className="project-card-img" style={{ background: 'linear-gradient(135deg, var(--navy), color-mix(in oklch, var(--navy) 85%, var(--white)))' }}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"><path d="M3 21h18M3 21V3l6 6 4-4 8 8v8" /><path d="M3 21l6-6 4 4 8-8" /></svg>
                  </div>
                  <div className="project-card-body">
                    <span className="project-tag">Shipbuilding</span>
                    <h4>Newbuilding — 60m Offshore Support Vessel</h4>
                    <p>Complete piping and mechanical systems design and installation for a 60m OSV, including fuel, cooling, ballast, and fire-fighting systems.</p>
                  </div>
                </div>
                <div className="project-card fade-up">
                  <div className="project-card-img" style={{ background: 'linear-gradient(135deg, color-mix(in oklch, var(--accent) 70%, black), var(--navy))' }}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"><rect x="2" y="6" width="20" height="12" rx="2" /><path d="M6 12h.01M10 12h.01M14 12h.01M18 12h.01" /></svg>
                  </div>
                  <div className="project-card-body">
                    <span className="project-tag">Industrial Piping</span>
                    <h4>High-Pressure Steam Piping System — Chemical Plant</h4>
                    <p>Design and fabrication of ASME B31.3-compliant steam piping system, including supports, insulation, and hydrostatic testing for a major chemical processing facility.</p>
                  </div>
                </div>
                <div className="project-card fade-up">
                  <div className="project-card-img" style={{ background: 'linear-gradient(135deg, color-mix(in oklch, var(--navy) 80%, var(--accent)), var(--navy))' }}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"><path d="M4 20 L8 16 L12 20 L16 16 L20 20" /><path d="M4 16 L8 12 L12 16 L16 12 L20 16" /><path d="M4 8 L12 4 L20 8" /></svg>
                  </div>
                  <div className="project-card-body">
                    <span className="project-tag">Steel Structure</span>
                    <h4>Heavy Fabrication — Shipyard Gantry Crane Structure</h4>
                    <p>Structural steel fabrication and erection of a 100-ton gantry crane supporting structure, including welding procedure qualification and load testing.</p>
                  </div>
                </div>
                <div className="project-card fade-up">
                  <div className="project-card-img" style={{ background: 'linear-gradient(135deg, color-mix(in oklch, var(--navy) 50%, var(--surface)), var(--navy))' }}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"><circle cx="12" cy="12" r="9" /><path d="M12 2v20M2 12h20" /></svg>
                  </div>
                  <div className="project-card-body">
                    <span className="project-tag">Electrical</span>
                    <h4>Power Distribution System — Offshore Platform Retrofit</h4>
                    <p>Complete electrical engineering scope including MV switchgear, power distribution panels, cable tray routing, and SCADA integration for an offshore production platform.</p>
                  </div>
                </div>
                <div className="project-card fade-up">
                  <div className="project-card-img" style={{ background: 'linear-gradient(135deg, var(--navy), black)' }}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"><path d="M2 20 L22 20 M6 16 L6 20 M10 12 L10 20 M14 8 L14 20 M18 4 L18 20" /></svg>
                  </div>
                  <div className="project-card-body">
                    <span className="project-tag">Industrial Maintenance</span>
                    <h4>Annual Shutdown Maintenance — Cement Plant</h4>
                    <p>Coordinated shutdown maintenance program covering mechanical equipment overhaul, piping inspection, structural integrity assessment, and electrical system upgrades.</p>
                  </div>
                </div>
                <div className="project-card fade-up">
                  <div className="project-card-img" style={{ background: 'linear-gradient(135deg, var(--accent), color-mix(in oklch, var(--accent) 80%, black))' }}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"><path d="M12 2 L22 8.5 L22 15.5 L12 22 L2 15.5 L2 8.5 Z" /><path d="M12 22 L12 15.5" /><path d="M22 8.5 L12 15.5 L2 8.5" /></svg>
                  </div>
                  <div className="project-card-body">
                    <span className="project-tag">Offshore</span>
                    <h4>Offshore Structural Modification — Jacket Platform</h4>
                    <p>Engineering design, steel fabrication, and installation of structural modifications for an aging jacket platform, including underwater inspection and cathodic protection.</p>
                  </div>
                </div>
              </div>
              <div className="carousel-nav">
                <button onClick={() => { const w = window as any; w.scrollCarousel(-1) }} aria-label="Previous">&larr;</button>
                <div className="carousel-dots" id="carouselDots"></div>
                <button onClick={() => { const w = window as any; w.scrollCarousel(1) }} aria-label="Next">&rarr;</button>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Process ─── */}
        <section className="section" id="process">
          <div className="container">
            <div className="section-head section-head-center fade-up">
              <p className="section-label">Our Working Process</p>
              <h2 className="section-title">How We Deliver Engineering Solutions</h2>
              <p className="section-desc">A structured, transparent approach from initial consultation through ongoing support, ensuring every project is delivered on time, on budget, and to specification.</p>
            </div>
            <div className="process-timeline">
              <div className="process-step completed fade-up">
                <div className="process-step-num">01</div>
                <h4>Consultation</h4>
                <p>We begin by understanding your project requirements, technical specifications, budget, and timeline through detailed consultation and site assessment.</p>
              </div>
              <div className="process-step completed fade-up">
                <div className="process-step-num">02</div>
                <h4>Engineering Design</h4>
                <p>Our engineering team develops detailed design packages including calculations, drawings, material specifications, and procurement documentation.</p>
              </div>
              <div className="process-step fade-up">
                <div className="process-step-num">03</div>
                <h4>Fabrication</h4>
                <p>Certified workshops fabricate piping spools, steel structures, and assemblies under strict QA/QC controls with full traceability and documentation.</p>
              </div>
              <div className="process-step fade-up">
                <div className="process-step-num">04</div>
                <h4>Installation</h4>
                <p>Experienced site teams execute installation, erection, and integration work with minimal operational disruption and full HSE compliance.</p>
              </div>
              <div className="process-step fade-up">
                <div className="process-step-num">05</div>
                <h4>Testing &amp; Commissioning</h4>
                <p>Comprehensive testing including pressure tests, NDT, electrical commissioning, and performance verification to ensure all systems operate as designed.</p>
              </div>
              <div className="process-step fade-up">
                <div className="process-step-num">06</div>
                <h4>Maintenance Support</h4>
                <p>Ongoing maintenance programs, spare parts supply, periodic inspection, and technical support to maximize asset life and operational reliability.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Clients ─── */}
        <section className="section section-gray" id="clients">
          <div className="container">
            <div className="section-head section-head-center fade-up">
              <p className="section-label">Clients &amp; Partners</p>
              <h2 className="section-title">Trusted by Industry Leaders</h2>
              <p className="section-desc">We are proud to collaborate with leading shipyards, industrial plants, offshore operators, and engineering firms across Indonesia and the region.</p>
            </div>
            <div className="client-logos">
              <div className="client-logo fade-up">Shipyard Group A</div>
              <div className="client-logo fade-up">Offshore Energy Corp</div>
              <div className="client-logo fade-up">Industrial Plant Solutions</div>
              <div className="client-logo fade-up">Marine Engineering Co</div>
              <div className="client-logo fade-up">Petrochemical Industries</div>
              <div className="client-logo fade-up">Port &amp; Harbour Authority</div>
              <div className="client-logo fade-up">Metal Fabrication Inc</div>
              <div className="client-logo fade-up">Energy Development Ltd</div>
            </div>
          </div>
        </section>

        {/* ─── Contact ─── */}
        <section className="section section-dark" id="contact">
          <div className="container">
            <div className="section-head section-head-center fade-up">
              <p className="section-label">Contact Us</p>
              <h2 className="section-title" style={{ color: 'var(--white)' }}>Get in Touch With Our Team</h2>
              <p className="section-desc">Ready to discuss your next engineering project? Reach out to our team for a consultation, quote, or technical inquiry. We respond within 24 hours.</p>
            </div>
            <div className="contact-grid">
              <div className="contact-info fade-up">
                <h3 style={{ color: 'var(--white)' }}>PT. Nusa Pratama Sejahtera</h3>
                <p>Let&apos;s discuss how our engineering expertise can support your maritime, offshore, or industrial project. Our team is ready to provide professional solutions tailored to your needs.</p>
                <div className="contact-detail">
                  <div className="contact-detail-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" /></svg>
                  </div>
                  <div>
                    <div className="contact-detail-label" style={{ color: 'rgba(255,255,255,0.5)' }}>Office Address</div>
                    <div className="contact-detail-value" style={{ color: 'var(--white)' }}>KBD JL. GIOK 4 BLOK DE NO.08, Driyorejo, Gresik</div>
                  </div>
                </div>
                <div className="contact-detail">
                  <div className="contact-detail-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" /></svg>
                  </div>
                  <div>
                    <div className="contact-detail-label" style={{ color: 'rgba(255,255,255,0.5)' }}>Phone</div>
                    <div className="contact-detail-value" style={{ color: 'var(--white)' }}>+62 812-5206-0068</div>
                  </div>
                </div>
                <div className="contact-detail">
                  <div className="contact-detail-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>
                  </div>
                  <div>
                    <div className="contact-detail-label" style={{ color: 'rgba(255,255,255,0.5)' }}>Email</div>
                    <div className="contact-detail-value" style={{ color: 'var(--white)' }}>ptnusa.ps@gmail.com</div>
                  </div>
                </div>
                <div className="contact-detail">
                  <div className="contact-detail-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="M12 2v20" /></svg>
                  </div>
                  <div>
                    <div className="contact-detail-label" style={{ color: 'rgba(255,255,255,0.5)' }}>NPWP</div>
                    <div className="contact-detail-value" style={{ color: 'var(--white)' }}>43.980.956.7-642.000</div>
                  </div>
                </div>
              </div>
              <div className="contact-form fade-up">
                <h4>Send Us a Message</h4>
                <form onSubmit={(e) => { e.preventDefault(); alert('Thank you for reaching out. Our team will respond within 24 hours.') }}>
                  <div className="form-row">
                    <div className="field">
                      <label htmlFor="name">Full Name</label>
                      <input className="input" id="name" type="text" placeholder="Your name" required />
                    </div>
                    <div className="field">
                      <label htmlFor="company">Company</label>
                      <input className="input" id="company" type="text" placeholder="Company name" />
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="email">Email</label>
                    <input className="input" id="email" type="email" placeholder="you@company.com" required />
                  </div>
                  <div className="field">
                    <label htmlFor="subject">Subject</label>
                    <input className="input" id="subject" type="text" placeholder="How can we help?" />
                  </div>
                  <div className="field">
                    <label htmlFor="message">Message</label>
                    <textarea className="textarea" id="message" placeholder="Describe your project or inquiry..." required></textarea>
                  </div>
                  <button className="btn-submit" type="submit">Send Message</button>
                </form>
              </div>
            </div>
            <div className="map-placeholder fade-up">
              <span>&#x1F4CD; KBD JL. GIOK 4 BLOK DE NO.08, Driyorejo, Gresik — Indonesia</span>
            </div>
          </div>
        </section>
      </main>

      <PageFooter />
    </>
  )
}
