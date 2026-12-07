import { Link, type LinkProps } from 'react-router';
import styles from './ButtonLink.module.css';

/** A link that looks like a filled button, for the main action of an empty or Not found screen. */
export function ButtonLink({ className, ...props }: LinkProps) {
  return <Link className={[styles.link, className].filter(Boolean).join(' ')} {...props} />;
}
