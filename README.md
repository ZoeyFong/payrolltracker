# 💰 PAYROLL - Real-Time Payroll Tracker

A fun, brutalist-styled web app that tracks your payroll in real-time. Watch your money grow as time passes, and add discounts to adjust your work time dynamically!

## Features

- 🎯 **Real-Time Tracking**: Watch your payroll amount grow in real-time based on your monthly salary
- ⚡ **Discount System**: Add discounts with reasons (e.g., "Stock dropped 10%") to reduce work time and increase hourly rate
- 💾 **Local Storage**: Your data persists across sessions
- ⏸️ **Pause/Resume**: Control the tracking with pause and resume functionality
- 🎨 **Brutalist Design**: Bold, modern UI with a fun, eye-catching aesthetic
- 📱 **Responsive**: Works beautifully on both mobile and desktop

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd payroll
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import your repository in [Vercel](https://vercel.com)
3. Vercel will automatically detect Next.js and deploy

Or use the Vercel CLI:

```bash
npm i -g vercel
vercel
```

## How It Works

1. **Set Your Monthly Payroll**: Enter your monthly salary to start tracking
2. **Watch It Grow**: The app calculates your earnings in real-time based on:
   - 8 hours per day
   - 22 working days per month
   - Total: 176 hours per month
3. **Add Discounts**: When something affects your work (e.g., stock drops, reduced hours), add a discount:
   - The discount reduces your effective work time
   - Your hourly rate increases proportionally
   - The countdown shrinks, making your payroll grow faster
4. **Pause/Resume**: Control the tracking anytime

## Tech Stack

- **Next.js 16** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Vercel** - Deployment platform

## Project Structure

```
payroll/
├── app/
│   ├── layout.tsx      # Root layout
│   ├── page.tsx        # Main payroll tracking page
│   └── globals.css     # Global styles
├── public/             # Static assets
└── package.json        # Dependencies
```

## License

MIT

## Made with ❤️ and 💰

Enjoy watching your payroll grow!
