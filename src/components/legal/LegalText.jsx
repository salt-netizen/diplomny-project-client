import styles from './LegalText.module.css';

export default function LegalText({ title, intro, sections }) {
  return (
    <article className="container">
      <h1 className={styles.title}>{title}</h1>
      <div className={styles.body}>
        {intro}
        {sections.map((section, index) => (
          <section key={section.title}>
            <h2 className={styles.heading}>
              {index + 1}. {section.title}
            </h2>
            {section.items.map((item, position) => (
              <p key={position}>
                {index + 1}.{position + 1}. {item}
              </p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}