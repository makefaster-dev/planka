/*!
 * Copyright (c) 2025 PLANKA Software GmbH
 * Licensed under the Fair Use License: https://github.com/plankanban/planka/blob/master/LICENSE.md
 */

/*
 * The password-strength library is heavy and never needed for first paint, so
 * it is loaded on demand and cached. Callers that need a synchronous answer
 * use getZxcvbn() and trigger loadZxcvbn() as early as possible.
 */

let cached = null;
let promise = null;

export const loadZxcvbn = () => {
  if (!promise) {
    promise = import('zxcvbn').then((module) => {
      cached = module.default;
      return cached;
    });
  }

  return promise;
};

export const getZxcvbn = () => cached;
