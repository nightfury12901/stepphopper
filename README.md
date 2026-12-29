# Statehopper

An online property trading board game for 2 to 6 players. 64 tiles, 44 states in 12 countries.

## Play on your own computer
1. Install Node.js 18 or newer from https://nodejs.org
2. In this folder run: `node local.js` (there is nothing to `npm install`)
3. Open http://localhost:3000

## Put it on Vercel
1. In this folder run `npx vercel`. Sign in when asked and accept the default answers.
2. On vercel.com open the project, go to **Storage**, add **Upstash** (Redis) on the free plan
   and connect it to this project. Pick the Mumbai region if offered.
3. Run `npx vercel --prod`.
4. Open the **Production** address it prints and share your room link from there.

The database step is required: Vercel does not keep rooms in memory between requests.
`vercel.json` runs the server code in Mumbai (`bom1`); change it if your players are elsewhere.
Rooms expire 6 hours after the last move.

Click a property to build, sell or mortgage. The **3D / Flat** button switches the angled view off.

## Rules
The host can change starting cash, player limit and several rules in the lobby. These are the defaults.
- Turn order is shuffled. Start with $2000. Passing Start pays $300.
- Buy what you land on, or skip it (there are no auctions).
- Owning a whole country doubles its rent and lets you build evenly: 4 houses, then a hotel.
- Mortgage for half the price; lifting it costs 55%.
- Taxes, fines and card penalties paid to the bank go into the pot. Land on Vacation to take it, then miss a turn.
- Three doubles in a row sends you to prison.
- If your cash goes below zero, sell, mortgage or trade before your turn can continue, or go bankrupt.
- The host can remove a player who has left.

## Change things
Countries, states, prices and surprise cards are at the top of `engine.js`.
Run `node test.js` after changing rules.
