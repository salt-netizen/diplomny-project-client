import Panel from '../../../components/cabinet/Panel.jsx';
import styles from './cabinet.module.css';

// Контролера чатів на сервері ще немає, тому без запитів
export default function Messages() {
  return (
    <Panel title="Повідомлення">
      <div className={styles.chat}>
        <aside>
          <p className={styles.empty}>Чатів поки немає</p>
        </aside>
        <section>
          <p className={styles.empty}>
            Листування з власниками житла з&apos;явиться тут, коли чат стане доступним
          </p>
        </section>
      </div>
    </Panel>
  );
}
