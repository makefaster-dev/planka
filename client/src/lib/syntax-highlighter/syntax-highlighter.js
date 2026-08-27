/*!
 * Copyright (c) 2024 PLANKA Software GmbH
 * Licensed under the Fair Use License: https://github.com/plankanban/planka/blob/master/LICENSE.md
 */

import { detectLanguagesByFilename, languageLoaders } from './languages';

// The highlighter core is heavy and only needed when a text attachment is
// viewed, so it is imported lazily and cached for synchronous use afterwards.
let hljs = null;

const loadLanguages = async (languages) => {
  if (!hljs) {
    hljs = (await import('highlight.js')).default;
  }

  for (let i = 0; i < languages.length; i += 1) {
    const language = languages[i];

    if (!hljs.getLanguage(language) && languageLoaders[language]) {
      // eslint-disable-next-line no-await-in-loop
      await languageLoaders[language](hljs.registerLanguage);
    }
  }
};

const highlight = (content, languages) => {
  if (!hljs) {
    return { value: '', language: languages[0] };
  }

  return languages.length === 1
    ? hljs.highlight(content, { language: languages[0] })
    : hljs.highlightAuto(content, languages.length === 0 ? undefined : languages);
};

export default {
  detectLanguagesByFilename,
  loadLanguages,
  highlight,
};
