import { createContext, useContext, useReducer, useEffect } from 'react';

const ReadingListContext = createContext(null);

function getStorageKey() {
  const userEmail = localStorage.getItem('userEmail');
  return userEmail ? `readingList:${userEmail}` : 'readingList:guest';
}

function loadInitialList() {
  try {
    const raw =
      localStorage.getItem(getStorageKey()) ||
      localStorage.getItem('readingList');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      if (!action.payload || !action.payload.id) return state;
      const exists = state.some((item) => item.id === action.payload.id);
      if (exists) return state;
      return [...state, action.payload];
    }
    case 'REMOVE_BOOK': {
      const targetId =
        typeof action.payload === 'object' ? action.payload.id : action.payload;
      return state.filter((item) => item.id !== targetId);
    }
    case 'CLEAR_LIST':
      return [];
    case 'MERGE_LIST': {
      const incoming = Array.isArray(action.payload) ? action.payload : [];
      const map = new Map(state.map((book) => [book.id, book]));
      for (const book of incoming) {
        if (book && book.id && !map.has(book.id)) {
          map.set(book.id, book);
        }
      }
      return Array.from(map.values());
    }
    case 'SET_LIST':
      return Array.isArray(action.payload) ? action.payload : [];
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [items, dispatch] = useReducer(readingListReducer, [], loadInitialList);

  useEffect(() => {
    try {
      const serialized = JSON.stringify(items);
      localStorage.setItem(getStorageKey(), serialized);
      localStorage.setItem('readingList', serialized);
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addBook = (book) => dispatch({ type: 'ADD_BOOK', payload: book });
  const removeBook = (bookId) =>
    dispatch({ type: 'REMOVE_BOOK', payload: bookId });
  const clearList = () => dispatch({ type: 'CLEAR_LIST' });

  // Stretch: merge guest localStorage reading list into user's account list upon login
  const syncOnLogin = (email) => {
    try {
      const guestRaw = localStorage.getItem('readingList:guest');
      const guestItems = guestRaw ? JSON.parse(guestRaw) : [];
      const accountRaw = email
        ? localStorage.getItem(`readingList:${email}`)
        : null;
      const accountItems = accountRaw ? JSON.parse(accountRaw) : [];

      const mergedMap = new Map();
      [...accountItems, ...guestItems, ...items].forEach((b) => {
        if (b && b.id) mergedMap.set(b.id, b);
      });
      const merged = Array.from(mergedMap.values());

      if (email) {
        localStorage.setItem('userEmail', email);
        localStorage.setItem(`readingList:${email}`, JSON.stringify(merged));
      }
      localStorage.removeItem('readingList:guest');
      dispatch({ type: 'SET_LIST', payload: merged });
    } catch {
      dispatch({ type: 'MERGE_LIST', payload: items });
    }
  };

  return (
    <ReadingListContext.Provider
      value={{
        items,
        count: items.length,
        dispatch,
        addBook,
        removeBook,
        clearList,
        syncOnLogin,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const ctx = useContext(ReadingListContext);
  if (!ctx) {
    throw new Error('useReadingList must be used inside a ReadingListProvider');
  }
  return ctx;
}
