import { Link } from 'react-router-dom';
import './tokens.css';
import styles from './Button.module.css';

/* variant: primary | secondary | danger | link; size: md (56px) | sm */
export default function Button({
  variant = 'primary',
  size = 'md',
  to,
  type = 'button',
  className = '',
  ...props
}) {
  const classes = [styles.button, styles[variant], size === 'sm' && styles.sm, className]
    .filter(Boolean)
    .join(' ');

  if (to) return <Link to={to} className={classes} {...props} />;

  return <button type={type} className={classes} {...props} />;
}
