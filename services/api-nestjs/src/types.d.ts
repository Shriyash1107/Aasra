// Minimal typings to prevent editor errors before dependencies are installed.
// After running `npm install`, these errors should disappear.

declare namespace Express {
  interface Request {
    user?: any;
  }
}

