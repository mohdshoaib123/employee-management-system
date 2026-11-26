function formatLog(level, meta, message) {
  const timestamp = new Date().toISOString();
  if (typeof meta === 'string') {
    return `[${timestamp}] ${level.toUpperCase()}: ${meta}`;
  }
  const serializedMeta = meta ? ` ${JSON.stringify(meta)}` : '';
  return `[${timestamp}] ${level.toUpperCase()}: ${message || ''}${serializedMeta}`;
}

const logger = {
  info(meta, message) {
    console.info(formatLog('info', meta, message));
  },
  warn(meta, message) {
    console.warn(formatLog('warn', meta, message));
  },
  error(meta, message) {
    console.error(formatLog('error', meta, message));
  },
};

export default logger;
