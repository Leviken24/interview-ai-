const logger = {
  info: (event, meta = {}) => {
    const timestamp = new Date().toISOString();
    console.log(`[INFO] ${timestamp} [${event}]`, JSON.stringify(meta));
  },
  warn: (event, meta = {}) => {
    const timestamp = new Date().toISOString();
    console.warn(`[WARN] ${timestamp} [${event}]`, JSON.stringify(meta));
  },
  error: (event, err) => {
    const timestamp = new Date().toISOString();
    const errorMsg = err?.message || err;
    console.error(`[ERROR] ${timestamp} [${event}] ${errorMsg}`);
  }
};

module.exports = logger;
