// ============================================================
//  ShopAI — Custom React Hooks
// ============================================================

import { useState, useEffect, useRef, useCallback } from 'react';
import { debounce, mockApiCall } from '../utils/businessLogic';

/**
 * Persist state to localStorage with JSON serialization.
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored !== null ? JSON.parse(stored) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* ignore */
    }
  }, [key, value]);

  return [value, setValue];
}

/**
 * Track drag-over state on a drop target.
 */
export function useDragDrop(onDrop) {
  const [isDragging, setIsDragging] = useState(false);
  const counterRef = useRef(0);

  const handlers = {
    onDragOver: (e) => { e.preventDefault(); },
    onDragEnter: (e) => {
      e.preventDefault();
      counterRef.current++;
      setIsDragging(true);
    },
    onDragLeave: () => {
      counterRef.current--;
      if (counterRef.current === 0) setIsDragging(false);
    },
    onDrop: (e) => {
      e.preventDefault();
      counterRef.current = 0;
      setIsDragging(false);
      const files = Array.from(e.dataTransfer.files);
      if (files.length) onDrop(files[0]);
    },
  };

  return { isDragging, handlers };
}

/**
 * Simulate a multi-step upload with progress.
 */
export function useUploadProgress() {
  const [state, setState] = useState({
    status: 'idle', // idle | uploading | parsing | done | error
    progress: 0,
    message: '',
  });

  const startUpload = useCallback((filename) => {
    setState({ status: 'uploading', progress: 0, message: `Reading ${filename}…` });

    const tick = setInterval(() => {
      setState(prev => {
        if (prev.progress >= 60) {
          clearInterval(tick);
          setState({ status: 'parsing', progress: 65, message: 'Parsing rows…' });
          setTimeout(() => {
            let p = 65;
            const tick2 = setInterval(() => {
              p += Math.random() * 18;
              if (p >= 100) {
                clearInterval(tick2);
                setState({ status: 'done', progress: 100, message: 'Upload complete!' });
              } else {
                setState({ status: 'parsing', progress: Math.min(p, 99), message: 'Validating data…' });
              }
            }, 150);
          }, 400);
          return prev;
        }
        return { ...prev, progress: prev.progress + Math.random() * 20 };
      });
    }, 180);
  }, []);

  const reset = useCallback(() => {
    setState({ status: 'idle', progress: 0, message: '' });
  }, []);

  return { ...state, startUpload, reset };
}

/**
 * Simple async action hook with loading / error state.
 */
export function useAsyncAction() {
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);
  const [success, setSuccess] = useState(false);

  const run = useCallback(async (asyncFn) => {
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      await asyncFn();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (e) {
      setError(e.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, success, run };
}

/**
 * Debounced state — updates value after user stops typing.
 */
export function useDebounced(initialValue, delay = 400) {
  const [immediate, setImmediate] = useState(initialValue);
  const [debounced, setDebounced] = useState(initialValue);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(immediate), delay);
    return () => clearTimeout(timer);
  }, [immediate, delay]);

  return [immediate, debounced, setImmediate];
}

/**
 * Copy-to-clipboard with a brief "Copied!" feedback window.
 */
export function useCopyToClipboard() {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  }, []);

  return { copied, copy };
}

/**
 * Window resize observer — returns current width.
 */
export function useWindowWidth() {
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handler = debounce(() => setWidth(window.innerWidth), 100);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  return width;
}
