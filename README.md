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

纯静态导出，部署在 GitHub Pages：**https://payroll.zoey-toolkit.com**

1. 仓库 Settings → Pages → Source 选择 **GitHub Actions**，Custom domain 填 `payroll.zoey-toolkit.com`
2. DNS 侧加一条 `CNAME payroll → zoeyfong.github.io`（Cloudflare 需设为 DNS only，不能开代理，否则 GitHub 无法签发证书）
3. 推送到 `main` 分支即触发 [.github/workflows/deploy.yml](.github/workflows/deploy.yml)：`npm ci` → `next build`（输出到 `out/`）→ 发布到 Pages
4. 自定义域名下站点位于根路径，因此不需要 `basePath`

本地预览构建产物：

```bash
npm run build
npx serve out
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
- **GitHub Pages** - Deployment platform (static export)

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
