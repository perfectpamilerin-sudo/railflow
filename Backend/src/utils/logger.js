const formatLog = (level, args) => {
  const timestamp = new Date().toISOString();
  return `[${timestamp}] [${level}]${args.map(arg => typeof arg === "object" ? ` ${JSON.stringify(arg)}` : ` ${arg}`).join("")}`;
};

export const logger = {
  info: (...args) => console.log(formatLog("info", args)),
  warn: (...args) => console.warn(formatLog("warn", args)),
  error: (...args) => console.error(formatLog("error", args)),
  debug: (...args) => {
    if (process.env.NODE_ENV === "development") {
      console.log(formatLog("debug", args));
    }
  },
};
