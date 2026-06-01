'use client'

export default function ContactForm() {
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    const data = {
      name: formData.get('name') as string,
      company: formData.get('company') as string,
      email: formData.get('email') as string,
      subject: formData.get('subject') as string,
      message: formData.get('message') as string,
    }

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (res.ok) {
        alert(
          'Thank you for reaching out. Our team will respond within 24 hours.'
        )
        form.reset()
      } else {
        const err = await res.json()
        alert(err?.error ?? 'Something went wrong. Please try again.')
      }
    } catch {
      alert('Network error. Please check your connection and try again.')
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="name">Full Name</label>
        <input id="name" name="name" type="text" placeholder="Your name" required />
      </div>
      <div className="form-group">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" type="text" placeholder="Company name" />
      </div>
      <div className="form-group">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" placeholder="you@company.com" required />
      </div>
      <div className="form-group">
        <label htmlFor="subject">Subject</label>
        <input id="subject" name="subject" type="text" placeholder="How can we help?" />
      </div>
      <div className="form-group">
        <label htmlFor="message">Message</label>
        <textarea
          id="message"
          name="message"
          placeholder="Describe your project or inquiry..."
          required
        />
      </div>
      <button className="btn btn-primary w-full justify-center" type="submit">
        Send Message
      </button>
    </form>
  )
}
