import { useEffect, useState } from 'react';
import styles from './UserProfile.module.css';

export interface User {
  id: number;
  name: string;
  email: string;
}

// В реальном проекте это был бы отдельный api-модуль (api/users.ts).
// Вынесено отдельно специально, чтобы в тестах его было удобно мокать
// через jest.mock('./api').
export const fetchUser = async (id: number): Promise<User> => {
  const response = await fetch(`/api/users/${id}`);
  if (!response.ok) {
    throw new Error('Не удалось загрузить пользователя');
  }
  return response.json();
}

interface UserProfileProps {
  userId: number;
}

export const UserProfile = ({ userId }: UserProfileProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');

    fetchUser(userId)
      .then((data) => {
        if (!cancelled) {
          setUser(data);
          setStatus('success');
        }
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (status === 'loading') {
    return <p className={styles.message}>Загрузка...</p>;
  }

  if (status === 'error') {
    return <p className={styles.error}>Ошибка загрузки профиля</p>;
  }

  return (
    <div className={styles.card} data-testid={"userProfile"}>
      <h2 className={styles.name}>{user!.name}</h2>
      <p className={styles.email}>{user!.email}</p>
    </div>
  );
}
