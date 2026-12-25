export function createRequestGate() {
  let current = 0;
  return {
    next() {
      current += 1;
      return current;
    },
    isCurrent(id) {
      return id === current;
    },
  };
}

export function createEnglishBankLoader(importer) {
  let pending = null;
  return {
    load() {
      if (!pending) {
        pending = Promise.resolve()
          .then(() => importer())
          .catch((error) => {
            pending = null;
            throw error;
          });
      }
      return pending;
    },
    reset() {
      pending = null;
    },
  };
}
