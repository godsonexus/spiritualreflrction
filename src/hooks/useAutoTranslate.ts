import { useCallback, useEffect, useRef, useState } from 'react';
import { AppLanguage } from '../types/calender';
import { translatePayload, TranslationKind } from '../utils/translateContent';

export function useAutoTranslate<T extends object>(params: {
  language: AppLanguage;
  sourceLanguage?: AppLanguage;
  kind: TranslationKind;
  cacheKey: string;
  payload: T | null;
  enabled?: boolean;
}) {
  const { language, sourceLanguage = 'en', kind, cacheKey, payload, enabled = true } = params;
  const [translated, setTranslated] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [retryTick, setRetryTick] = useState(0);

  const payloadRef = useRef(payload);
  payloadRef.current = payload;
  const payloadKey = payload ? JSON.stringify(payload).slice(0, 400) + ':' + JSON.stringify(payload).length : '';

  useEffect(() => {
    const currentPayload = payloadRef.current;
    if (!enabled || !currentPayload || !language || language === sourceLanguage) {
      setTranslated(null);
      setLoading(false);
      setError('');
      return;
    }

    let active = true;
    setLoading(true);
    setError('');

    translatePayload<T>({
      targetLanguage: language,
      sourceLanguage,
      kind,
      cacheKey,
      payload: currentPayload,
    })
      .then((res) => {
        if (active) {
          setTranslated(res);
        }
      })
      .catch((err) => {
        if (active) {
          setTranslated(null);
          setError(err instanceof Error ? err.message : 'Translation failed.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [language, sourceLanguage, kind, cacheKey, enabled, retryTick, payloadKey]);

  const retry = useCallback(() => {
    setRetryTick((t) => t + 1);
  }, []);

  return {
    data: language === sourceLanguage ? payload : translated || payload,
    isTranslated: language !== sourceLanguage && translated !== null,
    loading,
    error,
    retry,
  };
}
