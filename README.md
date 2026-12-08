# Oracle Screener

ORACLE SCREENER — Initial Product Build



Build a premium, responsive cryptocurrency analytics and curated project discovery platform called ORACLE SCREENER.



Tagline: Discover. Verify. Navigate.



This is a serious Web3 market intelligence product designed to help users discover cryptocurrency tokens, explore market activity across multiple blockchains and identify community-reviewed projects.



The product must combine the market discovery experience of DexScreener with an independent, carefully moderated project directory.



IMPORTANT: Build a functional application foundation, not just a static landing page.



1. BRAND IDENTITY



Product name: ORACLE SCREENER



Use:



- Near-black background (#080B0F)

- Dark surface panels (#10161D)

- Emerald green primary accent (#00D395)

- White primary text

- Muted grey secondary text

- Subtle borders and clean data visualization



Design direction:

Professional cryptocurrency trading terminal, institutional analytics dashboard and modern Web3 discovery platform.



Avoid:



- Generic AI-generated landing page aesthetics

- Excessive gradients

- Excessive rounded cards

- Unnecessary animations

- Oversized decorative typography

- Fake statistics and fabricated market data



2. MAIN NAVIGATION



Desktop sidebar:



- Overview

- Market Screener

- Trusted Projects

- Token Explorer

- Submit Project

- About ONS



Header:



- ORACLE SCREENER logo

- Global search field

- Blockchain selector

- Theme-independent dark interface

- Connect Wallet button (visual placeholder only; do not implement wallet connection yet)



Mobile:

Create a responsive navigation experience with an accessible menu.



3. OVERVIEW DASHBOARD



Build a professional analytics dashboard containing:



- Market overview

- Trending tokens

- Recently discovered tokens

- Top trading pairs

- Recently approved projects

- Blockchain ecosystem overview

- Token search



Include market data columns:

Token, Chain, Price, 24H Change, Liquidity, 24H Volume and Market Cap.



Use clearly labeled sample data only where live API data is not connected. Never present sample data as real-time market information.



4. MARKET SCREENER



Create a functional market screener page with:



- Search tokens by name, symbol or contract address.

- Filter by blockchain.

- Filter by 24-hour price movement.

- Sort by price, liquidity, volume and market capitalization.

- Display token logos, trading pairs and market information.

- Provide loading, empty and error states.



Support multiple blockchain ecosystems rather than restricting the product to one network.



5. TRUSTED PROJECTS



Create a curated project directory.



Every project listing should display:



- Project name and logo

- Description

- Blockchain

- Token symbol

- Contract address

- Official website

- Social links

- Verification status

- Date approved



Provide filters by blockchain and project category.



Use these review statuses:



- Verified: reviewed and approved by the ONS team.

- Under Review: awaiting assessment.

- Rejected: not approved.



Make clear that verification represents an internal review and does not guarantee investment safety or future performance.



6. TOKEN EXPLORER



Build a token detail page with:



- Token name and symbol

- Network

- Contract address

- Current price

- Price change

- Liquidity

- Trading volume

- Market capitalization

- Trading pair information

- Chart section

- Link to the corresponding DexScreener page where available.



Do not fabricate live token information.



7. SUBMIT PROJECT



Create a project submission page with fields for:



- Project name

- Token name

- Token symbol

- Blockchain

- Contract address

- Website

- Telegram

- X account

- Project description

- Team contact email



Explain that submissions are free and subject to manual review.



Do not automatically mark submissions as verified.



8. ABOUT AND VERIFICATION STANDARDS



Explain:



- Why ORACLE SCREENER exists.

- Its commitment to transparency.

- Its project review process.

- The difference between market data and project verification.

- Why some projects may not be listed.



9. TECHNICAL REQUIREMENTS



Use:



- React

- TypeScript

- Tailwind CSS

- Reusable components

- Clean component architecture

- Responsive layouts

- Accessible forms and navigation



Prepare the application for future integration with:



- DexScreener public API

- Firebase Authentication

- Firebase Firestore

- Administrative project moderation



Do not expose secret credentials in frontend code.



Do not build fake authentication, fake verification or fake wallet functionality.



10. QUALITY REQUIREMENTS



Every navigation item must lead to a properly designed page.



Search, sorting and filtering controls should work with available data.



Use reusable components and sensible project structure.



The mobile interface must be polished, not simply a compressed desktop layout.



Build the complete first-stage application now. Prioritize visual quality, usability and a solid foundation for real API and database integration.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/48ed4d8c-1b95-4e1e-aded-021311cae0cb).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
