// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // schema.gen.ts is generated from contract/openapi.yaml (npm run contract:types).
    ignores: ['dist/*', 'coverage/*', 'src/api/schema.gen.ts'],
  },
]);
