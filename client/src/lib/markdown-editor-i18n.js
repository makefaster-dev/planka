/*!
 * Copyright (c) 2025 PLANKA Software GmbH
 * Licensed under the Fair Use License: https://github.com/plankanban/planka/blob/master/LICENSE.md
 */

/*
 * Connects the lazily-loaded markdown editor to the locale data the i18n
 * module collects at boot. Imported only from the editor chunk so the editor
 * stays off the entry bundle.
 */

import { configure as configureMarkdownEditor } from '@gravity-ui/markdown-editor';
// eslint-disable-next-line import/no-unresolved
import { i18n as markdownEditorI18n } from '@gravity-ui/markdown-editor/_/i18n/i18n';

import i18n, { FALLBACK_LANGUAGE } from '../i18n';

markdownEditorI18n.setFallbackLang(FALLBACK_LANGUAGE);

i18n.markdownEditor.connect({
  addLocale(language, locale) {
    Object.entries(locale).forEach(([keyset, data]) => {
      markdownEditorI18n.registerKeyset(language, keyset, data);
    });
  },
  setLanguage(language) {
    configureMarkdownEditor({
      lang: language,
    });
  },
});
