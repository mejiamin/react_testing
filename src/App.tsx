import { Counter } from './components';
import styles from './App.module.css'

export const App = () => {
  return (
    <div className={styles.app}>
      <Counter />
    </div>
  );
}
