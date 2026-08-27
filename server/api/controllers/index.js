/*!
 * Copyright (c) 2025 PLANKA Software GmbH
 * Licensed under the Fair Use License: https://github.com/plankanban/planka/blob/master/LICENSE.md
 */

module.exports = {
  exits: {
    success: {
      responseType: 'view',
      viewTemplatePath: 'index',
    },
  },

  fn() {
    // A short freshness window lets repeat visits skip the HTML round trip
    // while still picking up new deployments quickly.
    this.res.set('Cache-Control', 'private, max-age=60');

    return {
      basePath: sails.config.custom.baseUrlPath,
    };
  },
};
