/*!
 * Copyright (c) 2024 PLANKA Software GmbH
 * Licensed under the Fair Use License: https://github.com/plankanban/planka/blob/master/LICENSE.md
 */

import React, { Suspense } from 'react';

const LazyMarkdownEditor = React.lazy(() => import('./MarkdownEditor'));

const MarkdownEditor = React.forwardRef((props, ref) =>
  React.createElement(
    Suspense,
    { fallback: null },
    React.createElement(LazyMarkdownEditor, { ...props, ref }),
  ),
);

MarkdownEditor.displayName = 'MarkdownEditor';

export default React.memo(MarkdownEditor);
