module.exports = {
  extends: '@vitejs/eslint-config',
  env: {
    browser: true,
    node: true,
    es2022: true,
  },
  ignorePatterns: ['dist/', 'node_modules/'],
  rules: {
    'no-console': 'warn',
    'no-unused-vars': 'error',
    'no-use-before-define': 'error',
  },
}
