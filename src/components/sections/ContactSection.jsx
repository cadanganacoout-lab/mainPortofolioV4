import { useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, LoaderCircle, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { emailAddress, socialLinks } from "../../data/portfolio";
import BrandLogo from "../shared/BrandLogo";

function ContactSection({
  variant = "landing",
  onEnterB1,
  isTransitioning = false,
  showFooterBar = true,
}) {
  const isB1Experience = variant === "b1";
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState({ type: "idle", message: "" });
  const [copied, setCopied] = useState(false);
  const [isContactFormOpen, setIsContactFormOpen] = useState(isB1Experience);
  const formStartedAt = useRef(Date.now());
  const messageFieldRef = useRef(null);

  useLayoutEffect(() => {
    const messageField = messageFieldRef.current;
    if (!messageField) return;

    messageField.style.height = "auto";
    messageField.style.height = `${messageField.scrollHeight}px`;
  }, [formData.message, isContactFormOpen]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      const fallback = document.createElement("textarea");
      fallback.value = emailAddress;
      document.body.appendChild(fallback);
      fallback.select();
      document.execCommand("copy");
      document.body.removeChild(fallback);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ type: "loading", message: "Sending your message..." });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          subject: isB1Experience ? "Portfolio inquiry" : formData.subject,
          website: event.currentTarget.elements.website.value,
          formStartedAt: formStartedAt.current,
        }),
      });
      const responseText = await response.text();
      let result;

      try {
        result = responseText ? JSON.parse(responseText) : null;
      } catch {
        result = null;
      }

      if (!result || typeof result !== "object" || Array.isArray(result)) {
        throw new Error(
          response.ok
            ? "The contact service returned an empty or invalid response. Please try again later."
            : `The contact service returned an invalid response (HTTP ${response.status}). Please try again later.`,
        );
      }

      if (!response.ok) {
        throw new Error(result.error || "Message could not be sent. Please try again.");
      }

      setStatus({
        type: "success",
        message: "Thanks! Your message has been sent.",
      });
      setFormData({ name: "", email: "", subject: "", message: "" });
      formStartedAt.current = Date.now();
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error instanceof TypeError
            ? "Could not connect to the contact service. Please try again."
            : error.message,
      });
    }
  };

  if (isB1Experience) {
    return (
      <section id="contact" className="landing-contact-footer b1-contact-footer">
        <div className="b1-contact-frame">
          <div className="b1-contact-panel">
            <header className="b1-contact-topbar">
              <span>[Contact]</span>
              <a href="#b1-top" aria-label="Gilang Faid, back to top">
                GILANG<span aria-hidden="true">•</span>
              </a>
              <a href="#b1-top">[Back to top]</a>
            </header>

            <div className="b1-contact-layout">
              <div className="b1-contact-intro">
                <h2>
                  Let’s build
                  <br />
                  something useful.
                </h2>
                <p>
                  Useful, intuitive digital products built to a professional
                  standard.
                </p>
                <nav
                  className="b1-contact-socials"
                  aria-label="Social media"
                >
                  {socialLinks.map(({ label, href, icon: Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={label}
                      title={label}
                    >
                      <Icon size={17} aria-hidden="true" />
                    </a>
                  ))}
                </nav>
              </div>

              <div className="b1-contact-aside">
                <div className="b1-contact-info">
                  <div>
                    <h3>Contact info</h3>
                    <a href={`mailto:${emailAddress}`}>{emailAddress}</a>
                  </div>
                  <div>
                    <h3>Phone</h3>
                    <a href="tel:+6288991531800">0889-9153-1800</a>
                  </div>
                </div>

                <form
                  id="contact-submit-form"
                  className="contact-form b1-contact-form"
                  onSubmit={handleSubmit}
                  aria-busy={status.type === "loading"}
                >
                  <label className="contact-honeypot" aria-hidden="true">
                    Leave this field empty
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </label>

                  <div className="contact-form-grid">
                    <div className="contact-field">
                      <label className="sr-only" htmlFor="contact-name">
                        Your name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        name="name"
                        autoComplete="name"
                        maxLength={120}
                        required
                        placeholder="Your name"
                        value={formData.name}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="contact-field">
                      <label className="sr-only" htmlFor="contact-email">
                        Your email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        name="email"
                        autoComplete="email"
                        maxLength={254}
                        required
                        placeholder="Email address"
                        value={formData.email}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="contact-field">
                    <label className="sr-only" htmlFor="contact-message">
                      Message
                    </label>
                    <textarea
                      ref={messageFieldRef}
                      id="contact-message"
                      name="message"
                      rows="2"
                      maxLength={5000}
                      required
                      placeholder="Tell me about your project..."
                      value={formData.message}
                      onChange={handleChange}
                    />
                  </div>

                  {status.message && (
                    <div
                      className={`form-status form-status-${status.type}`}
                      role={status.type === "error" ? "alert" : "status"}
                    >
                      {status.message}
                    </div>
                  )}

                  <div className="b1-contact-form-actions">
                    <a
                      href="https://wa.me/6288991531800"
                      target="_blank"
                      rel="noreferrer"
                      className="b1-contact-whatsapp"
                    >
                      Message on WhatsApp
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                    <button
                      type="submit"
                      className="button-primary"
                      disabled={status.type === "loading"}
                    >
                      {status.type === "loading" ? (
                        <>
                          <LoaderCircle
                            size={16}
                            className="loading-spinner"
                          />
                          Sending...
                        </>
                      ) : (
                        "Send message"
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const SectionElement = isB1Experience ? "section" : "footer";

  return (
    <SectionElement
      id="contact"
      className={`landing-contact-footer${isB1Experience ? " b1-contact-footer" : ""}`}
    >
      <div className="contact-footer-inner mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div
          className={`contact-panel${isB1Experience ? " b1-contact-panel" : " reveal"}`}
        >
          <div className="contact-glow" aria-hidden="true" />
          <div className="contact-content">
            {isB1Experience && (
              <p className="b1-contact-kicker">Contact</p>
            )}
            <h2>
              {isB1Experience ? (
                <span>Get in touch</span>
              ) : (
                <>
                  Let’s
                  <br />
                  <span>connect.</span>
                </>
              )}
            </h2>

            {!isB1Experience && (
              <div className="contact-cta-row">
                <button
                  type="button"
                  className="button-dark"
                  aria-expanded={isContactFormOpen}
                  aria-controls="contact-message-form"
                  onClick={() => setIsContactFormOpen((isOpen) => !isOpen)}
                >
                  <Mail size={16} />
                  {isContactFormOpen ? "Close message form" : "Send a message"}
                  <ArrowUpRight size={16} />
                </button>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="copy-button copy-button-dark"
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  {copied ? "Copied" : "Copy email"}
                </button>
              </div>
            )}

            <div
              id="contact-message-form"
              className="contact-form-panel"
              hidden={!isContactFormOpen}
            >
              <form
                id="contact-submit-form"
                className="contact-form"
                onSubmit={handleSubmit}
                aria-busy={status.type === "loading"}
              >
                <label className="contact-honeypot" aria-hidden="true">
                  Leave this field empty
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </label>

                <div className="contact-form-grid">
                  <div className="contact-field">
                    <label htmlFor="contact-name">Your name</label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      autoComplete="name"
                      maxLength={120}
                      required
                      value={formData.name}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="contact-field">
                    <label htmlFor="contact-email">Your email</label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      autoComplete="email"
                      maxLength={254}
                      required
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {!isB1Experience && (
                  <div className="contact-field">
                    <label htmlFor="contact-subject">Subject</label>
                    <input
                      id="contact-subject"
                      type="text"
                      name="subject"
                      maxLength={160}
                      required
                      value={formData.subject}
                      onChange={handleChange}
                    />
                  </div>
                )}

                <div className="contact-field">
                  <label htmlFor="contact-message">Message</label>
                  <textarea
                    ref={messageFieldRef}
                    id="contact-message"
                    name="message"
                    rows="2"
                    maxLength={5000}
                    required
                    value={formData.message}
                    onChange={handleChange}
                  />
                </div>

                {status.message && (
                  <div
                    className={`form-status form-status-${status.type}`}
                    role={status.type === "error" ? "alert" : "status"}
                  >
                    {status.message}
                  </div>
                )}
              </form>
            </div>
          </div>

          <div className="contact-aside">
            <div className="contact-social-list">
              <span className="contact-aside-label">FIND ME ON</span>

              {socialLinks.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="contact-social"
                >
                  <Icon size={16} />
                  {label}
                </a>
              ))}

              <span className="contact-phone">
                0889-9153-1800 · MESSAGE ONLY
              </span>
              {onEnterB1 && (
                <button
                  type="button"
                  className="a1-b1-entry"
                  onClick={onEnterB1}
                  disabled={isTransitioning}
                  aria-busy={isTransitioning}
                >
                  just kidding, time to get serious
                </button>
              )}
            </div>

            {isContactFormOpen && (
              <div className="contact-aside-actions">
                <span className="contact-aside-label">SEND YOUR MESSAGE</span>
                <button
                  type="submit"
                  form="contact-submit-form"
                  className="button-primary button-compact"
                  disabled={status.type === "loading"}
                >
                  {status.type === "loading" ? (
                    <>
                      <LoaderCircle size={16} className="loading-spinner" />
                      Sending...
                    </>
                  ) : (
                    "Send message"
                  )}
                </button>
                <a
                  href="https://wa.me/6288991531800"
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                >
                  Message on WhatsApp
                  <ArrowUpRight size={14} />
                </a>
              </div>
            )}
          </div>
        </div>

        {showFooterBar && (
          <div className="contact-footer-bar">
            <Link to="#home" className="brand-mark brand-mark-small">
              <BrandLogo />
              <span>Gilang Faid</span>
            </Link>
            <p>Independently made by Gilang Nur Maulida Faid · 2026</p>
            <Link to="#home" className="back-to-top-link">
              Back to top <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </SectionElement>
  );
}

export default ContactSection;
