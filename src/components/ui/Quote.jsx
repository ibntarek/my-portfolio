// Short pull-quote: accent bar + muted text. Used in Expertise and Certifications.
export default function Quote({ children, className = '' }) {
  return <blockquote className={`quote ${className}`}>{children}</blockquote>
}
