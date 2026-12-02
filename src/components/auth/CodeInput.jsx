import { useRef } from 'react';
import styles from './CodeInput.module.css';

export default function CodeInput({ value, onChange, length = 6, hasError = false }) {
  const inputs = useRef([]);
  const digits = Array.from({ length }, (_, i) => (value[i] && value[i] !== ' ' ? value[i] : ''));

  const update = (index, digit) => {
    const next = digits.map((d) => d || ' ');
    next[index] = digit || ' ';
    onChange(next.join('').trimEnd());
  };

  const handleChange = (index, event) => {
    const digit = event.target.value.replace(/\D/g, '').slice(-1);
    update(index, digit);
    if (digit && index < length - 1) {
      inputs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, event) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      inputs.current[index - 1].focus();
    }
  };

  const handlePaste = (event) => {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (!pasted) return;
    event.preventDefault();
    onChange(pasted);
    inputs.current[Math.min(pasted.length, length - 1)].focus();
  };

  return (
    <div className={styles.code} onPaste={handlePaste}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => (inputs.current[index] = element)}
          className={hasError ? styles.digitError : styles.digit}
          value={digit}
          placeholder=' '
          inputMode='numeric'
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          aria-label={`Цифра ${index + 1}`}
          onChange={(event) => handleChange(index, event)}
          onKeyDown={(event) => handleKeyDown(index, event)}
        />
      ))}
    </div>
  );
}