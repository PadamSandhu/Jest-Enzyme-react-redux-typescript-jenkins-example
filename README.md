# Loot Check

React 16 and Redux 3 wallet application implemented with strict TypeScript (no-any) and tested with Jest 22 and Enzyme 3. Actions are defined as discriminated unions, ensuring all cases are handled in each reducer. State persistence via cookies is performed separately from reducing, so it can be easily omitted when unit testing. Jenkinsfile describes 5 stages to install, type-check, lint, test (generating JUnit and Cobertura XML) and bundle the application.

## Quick Start

```bash
npm ci
npm run typecheck
npm run lint
npm test
npm run build
```

## Scripts

| Script | Command |
| --- | --- |
| `npm start` | `webpack-dev-server` |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | `tslint -c ./tslint.json -p ./tsconfig.json` |
| `npm test` | `jest` |
| `npm run test:coverage` | `jest --coverage` |
| `npm run build` | `webpack` |

## License

MIT
