import { useCallback, useEffect, useState } from 'react';
import { getServerError } from '../../../api/errors.js';

// loader має бути стабільною функцією (оголошеною поза компонентом)
export default function useLoad(loader, errorText) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    loader()
      .then((data) => active && setState({ data, loading: false, error: '' }))
      .catch(
        (err) =>
          active && setState({ data: null, loading: false, error: getServerError(err, errorText) }),
      );

    return () => {
      active = false;
    };
  }, [loader, errorText, attempt]);

  const reload = useCallback(() => {
    setState((current) => ({ ...current, loading: true, error: '' }));
    setAttempt((value) => value + 1);
  }, []);

  return { ...state, reload };
}
