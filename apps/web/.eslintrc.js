module.exports = {
  root: true,
  extends: ['@gatekeeper/eslint-config'],
  env: {
    browser: true,
    es2022: true,
  },
  settings: {
    react: {
      version: 'detect',
    },
  },
};
