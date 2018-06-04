# Loot Check (TypeScript + Jenkins Pipeline)

![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-111111?style=flat) ![Jenkins 5 stages](https://img.shields.io/badge/Jenkins-5%20stages-111111?style=flat)

This is a TypeScript version of the standard React 16 + Redux 3 'wallet' example application, using a 5-step declarative `Jenkinsfile` to build and test. All Redux action types are defined as discriminated unions, with appropriate `no-any` settings in TSLint and the TypeScript compiler, meaning any missing case to handle an action type will cause a compilation error. Cookies are read from and written to as a side effect of subscribing to the Redux store state, and so are not accessed directly by any of the Jest 22 and Enzyme 3 tests.

![Loot Check TypeScript Redux architecture and Jenkins pipeline](docs/architecture.svg)

As well as performing a fresh `npm ci` and `tsc --noEmit`, running TSLint, and running all tests under Jest, the Jenkins job produces JUnit-format and Cobertura XML reports, and performs a prod build via Webpack:

```bash
npm ci
npm run typecheck
npm run lint
npm test
npm run build
```

For local interactive work, run `npm start` (`webpack-dev-server`).
