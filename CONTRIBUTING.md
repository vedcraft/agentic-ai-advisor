# Contributing to Agentic AI Advisor

Thank you for helping. Bug reports, documentation fixes, catalog updates and features are all welcome.

By taking part you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to contribute

| You want to | Do this |
| --- | --- |
| Report a bug | [Open an issue](https://github.com/vedcraft/agentic-ai-advisor/issues) with steps to reproduce, what you expected and what happened |
| Report a security problem | Do **not** open an issue. Follow [SECURITY.md](SECURITY.md) |
| Suggest a feature | Open an issue describing the problem before writing a large change |
| Fix something small | Send a pull request directly |

## Set up

You need Node.js 24.x, Yarn Classic (1.22) and an Auth0 Regular Web Application (sign-in is required on every page).

```bash
git clone https://github.com/<your-account>/agentic-ai-advisor.git
cd agentic-ai-advisor
cp .env.example .env        # fill in the Auth0 values
yarn install --frozen-lockfile
yarn dev                    # http://localhost:3000
```

Model keys and a database are optional. See [Configuration](docs/wiki/Configuration.md).

To try AI features without paying for model calls, sign in with an account listed in `DEMO_USER_EMAILS`. Its model, decision, search and memory calls are simulated.

## Find your way around

1. [How to make common changes](docs/how-to.md): step-by-step recipes.
2. [Codebase guide](docs/codebase-guide.md): which file owns which behavior.
3. [Architecture](docs/architecture.md): request flows, identity and storage.

Every source file starts with a short description of what it does.

## Make a change

1. Fork the repository and create a branch from `main`.
2. Keep the change focused. One topic per pull request.
3. Follow the patterns in nearby files.
4. Add or update tests when you change calculations, state transitions or how credentials are resolved.
5. Update the documentation that describes what you changed.

### Code conventions

- TypeScript. Keep the boundaries: routes in `src/app`, UI in `src/components`, logic in `src/services`, client state in `src/store`, types in `src/types`.
- This project uses Next.js 16, which differs from earlier versions. The matching documentation is in `node_modules/next/dist/docs/`.
- Start each new source file with a license line and a one-line description:

  ```ts
  // SPDX-License-Identifier: Apache-2.0
  // What this file does.
  ```

- Never commit secrets or `.env` files.
- Never edit an applied migration. Add a new one.

### Check before you push

```bash
yarn lint
node --test --experimental-strip-types tests/*.test.ts
yarn build
```

CI runs lint, `yarn test:journey`, `yarn test:adrs` and the build. The command above also runs the test files CI does not.

## Open a pull request

- Say what changed and why, and link the issue if there is one.
- Include screenshots for visible changes, in light and dark themes.
- List the checks you ran, and any you could not run.
- A maintainer reviews every pull request. Address comments with new commits.

## License of contributions

The project is licensed under the [Apache License 2.0](LICENSE). As section 5 of that license states, any contribution you intentionally submit for inclusion is licensed under the same terms, without additional conditions, unless you say otherwise. You keep the copyright in your work.

Only submit work you have the right to submit. If you copy third-party code or content, its license must be compatible with Apache 2.0; keep its notices and mention it in the pull request.

This project follows Apache-style open source practices. It is not an Apache Software Foundation project.
