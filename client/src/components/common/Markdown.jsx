/*!
 * Copyright (c) 2024 PLANKA Software GmbH
 * Licensed under the Fair Use License: https://github.com/plankanban/planka/blob/master/LICENSE.md
 */

import React, { Suspense } from 'react';
import PropTypes from 'prop-types';

const MarkdownContent = React.lazy(() => import('./MarkdownContent'));

const Markdown = React.memo(({ children }) => (
  <Suspense fallback={<div className="yfm" />}>
    <MarkdownContent>{children}</MarkdownContent>
  </Suspense>
));

Markdown.propTypes = {
  children: PropTypes.string.isRequired,
};

export default Markdown;
