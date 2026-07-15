import { UserProfile } from './components';
import styles from './App.module.css'

export const App = () => {
  return (
    <div className={styles.app}>
      <UserProfile userId={1} />
    </div>
  );
}
