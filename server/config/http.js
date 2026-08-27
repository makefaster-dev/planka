/**
 * HTTP Server Settings
 * (sails.config.http)
 *
 * Configuration for the underlying HTTP server in Sails.
 * (for additional recommended settings, see `config/env/production.js`)
 *
 * For more information on configuration, check out:
 * https://sailsjs.com/config/http
 */

const fs = require('fs');
const path = require('path');
const mime = require('mime-types');
const serveStatic = require('serve-static');
const sails = require('sails');

const ENCODINGS = [
  { name: 'br', extension: '.br' },
  { name: 'gzip', extension: '.gz' },
];

// Serve a precompressed sibling (.br / .gz) of a static file when the client
// accepts that encoding, falling back to the plain file otherwise.
const tryServePrecompressed = (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return false;
  }

  const acceptEncoding = req.headers['accept-encoding'] || '';
  const urlPath = req.url.split('?')[0];

  if (urlPath.includes('..') || !urlPath.startsWith('/')) {
    return false;
  }

  const publicPath = sails.config.paths.public;
  const filePath = path.join(publicPath, path.normalize(urlPath));

  if (!filePath.startsWith(publicPath)) {
    return false;
  }

  const encoding = ENCODINGS.find(
    ({ name, extension }) =>
      acceptEncoding.includes(name) && fs.existsSync(`${filePath}${extension}`),
  );

  if (!encoding) {
    return false;
  }

  const compressedPath = `${filePath}${encoding.extension}`;
  const { size, mtime } = fs.statSync(compressedPath);

  res.set({
    'Content-Type': mime.lookup(filePath) || 'application/octet-stream',
    'Content-Encoding': encoding.name,
    'Content-Length': size,
    Vary: 'Accept-Encoding',
    'Last-Modified': mtime.toUTCString(),
    'Cache-Control': urlPath.startsWith('/assets/')
      ? `public, max-age=${sails.config.http.cache / 1000}, immutable`
      : 'public, max-age=0',
  });

  if (req.method === 'HEAD') {
    res.end();
    return true;
  }

  fs.createReadStream(compressedPath).pipe(res);
  return true;
};

module.exports.http = {
  /**
   *
   * Sails/Express middleware to run for every HTTP request.
   * (Only applies to HTTP requests -- not virtual WebSocket requests.)
   *
   * https://sailsjs.com/documentation/concepts/middleware
   *
   */

  middleware: {
    /**
     *
     * The order in which middleware should be run for HTTP requests.
     * (This Sails app's routes are handled by the "router" middleware below.)
     *
     */
    // order: [
    //   'cookieParser',
    //   'session',
    //   'bodyParser',
    //   'compress',
    //   'poweredBy',
    //   'router',
    //   'www',
    //   'favicon',
    // ],
    /**
     *
     * The body parser that will handle incoming multipart HTTP requests.
     *
     * https://sailsjs.com/config/http#?customizing-the-body-parser
     *
     */
    // bodyParser: (function _configureBodyParser(){
    //   var skipper = require('skipper');
    //   var middlewareFn = skipper({ strict: true });
    //   return middlewareFn;
    // })(),

    poweredBy: false,

    www(req, res, next) {
      if (tryServePrecompressed(req, res)) {
        return undefined;
      }

      const middleware = serveStatic(sails.config.paths.public, {
        maxAge: sails.config.http.cache,
        immutable: req.url.startsWith('/assets/'),
      });

      return middleware(req, res, next);
    },
  },
};
