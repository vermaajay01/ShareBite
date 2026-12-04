
module.exports = {
  root: true,
  env: {
    node: true,
    es2021: true,
  },
  extends: ["eslint:recommended", "google"],
  parserOptions: {
    ecmaVersion: 2021,
  },
  rules: {
    "no-undef": "off",
    "max-len": "off",
    "require-jsdoc": "off",
    "valid-jsdoc": "off",
  },
};
