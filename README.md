# RepoLoop

RepoLoop is a review exchange for developers. Submit your GitHub repository and it is
read, categorised, and shown to developers working in the same field. Review other
people's projects with honest, useful feedback, and your own project gets reviewed in
return.

Likes on RepoLoop are always voluntary. There is no like-for-like requirement and no
star farming — the point is real feedback that makes projects better.

## How it works

1. Add a public GitHub repository by pasting its link.
2. RepoLoop fetches the repository details from GitHub, reads the opening of its
   README, and files it under a category automatically — Website, AI / ML,
   Cyber Security, Mobile App, Game, Bot / Automation, Data, Tools / CLI, or Other.
3. Browse the feed, filter by category, search across every category, and sort by
   trending, newest here, recently updated, most forks, or name. Tap a topic on any
   card to find more repos like it, and share a repo straight from its card.
4. The review exchange itself is being built next: reviewing repositories in your
   field will put your own repository in front of other developers in return.

## Tech stack

- Next.js and React
- TypeScript
- GitHub REST API for repository data
- Submitted repositories stored on Vercel Blob
- Deployed on Vercel

## Tests

```bash
npm test
```

The tests cover automatic categorisation and GitHub link parsing.

## Running locally

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and fill in the values for the features you are
working on. Never commit a real `.env` file.

## License

MIT
