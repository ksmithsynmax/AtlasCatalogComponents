import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs"
  ],
  "framework": "@storybook/react-vite",
  // Left-nav section order. "Logos" is reserved on top for stories added later;
  // "*" catches anything not listed so it falls in after these.
  "storySorts": [{ order: ['Logos', 'Theme', 'Components', 'Charts', 'Templates', '*'] }]
});