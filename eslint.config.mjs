import antfu from "@antfu/eslint-config";

const atf = antfu({
  ignores: [
    "node_modules/**",
    "**/node_modules/**",
  ],
  formatters: true,
  react: true,
  stylistic: {
    indent: 2,
    quotes: "double",
    semi: true,
  },
  rules: {
    "semi": ["warn", "always"],
    "antfu/reasonable-newline": "off",
    "style/jsx-one-expression-per-line": "off",
    "antfu/top-level-function": "off",
    "eslinttailwindcss/no-custom-classname": "off",
    "no-console": "off",
    "style/brace-style": ["error", "1tbs", { allowSingleLine: true }],
    "node/prefer-global/process": "off",
  },
});

export default atf;
