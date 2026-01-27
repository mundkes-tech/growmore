# 💰 GrowMore – Smart Mutual Fund Investing Platform

> Discover, compare, and invest in India's best mutual funds. A comprehensive fintech platform designed to simplify investment decisions for modern Indian investors.

![Version](https://img.shields.io/badge/version-0.1.0-blue)
![Next.js](https://img.shields.io/badge/Next.js-15.5.9-black)
![React](https://img.shields.io/badge/React-19.1.0-61dafb)
![MongoDB](https://img.shields.io/badge/MongoDB-8.19.1-green)
![License](https://img.shields.io/badge/license-MIT-brightgreen)

---

## 🎯 Overview

**GrowMore** is a full-stack investment platform that empowers individual investors to research, compare, and manage mutual fund portfolios with intelligent calculators and real-time market data. Built with modern web technologies, it provides an intuitive, glassmorphic interface for seamless investment planning.

### 🌟 Key Highlights
- 📊 **Real-time Mutual Fund Data** – Live API integration with mfapi.in
- 🔍 **Advanced Fund Search & Filtering** – Smart search with category filters
- 📈 **Side-by-Side Fund Comparison** – Visual charts comparing up to 4 funds
- 🎓 **Investment Calculators** – SIP, Goal-Based, and SWP planning tools
- 👤 **User Authentication** – Secure JWT-based login system
- ⭐ **Personalized Watchlist** – Save and track favorite funds
- 🎨 **Modern UI/UX** – Glassmorphic design with 3D animations
- 📱 **Fully Responsive** – Desktop, tablet, and mobile optimized

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v16+ 
- **npm** or **yarn**
- **MongoDB** database (local or Atlas)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/growmore.git
   cd growmore
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_secure_jwt_secret
   CRON_SECRET=your_cron_secret
   NEXT_PUBLIC_API_URL=http://localhost:3000
   NEXT_PUBLIC_SITE_URL=https://your-production-domain.com
   DB_NAME=growmore
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Build for Production
```bash
npm run build
npm start
```

---

## 📋 Features

### 🏠 Dashboard & Navigation
- Beautiful glassmorphic hero section with 3D background
- Responsive navbar with authentication state
- Smooth gradient UI with modern animations

### 📚 Mutual Fund Browser
- Browse 8000+ Indian mutual funds
- Real-time fund data from MFAPI
- Server-side pagination (50 per page) for fast loads
- Filter by fund type (Equity, Debt, Hybrid, etc.)
- Search functionality with autocomplete
- Detailed fund performance pages

### 🔄 Fund Comparison Tool
- Compare up to 4 mutual funds simultaneously
- Side-by-side performance metrics
- Interactive Recharts visualization
- Historical return analysis
- Easy fund selection UI

### 🧮 Investment Calculators

**SIP Calculator**
- Monthly SIP investment planning
- Projected maturity value calculation
- Invested vs. Gains visualization
- Growth projection charts (5-20 years)

**Goal-Based Calculator**
- Calculate required SIP or lumpsum
- Achieve financial goals (Home, Education, Retirement)
- Interactive sliders for goal adjustment
- Comparison of SIP vs. Lumpsum strategies

**SWP Calculator**
- Systematic Withdrawal Planning
- Retirement income calculation
- Remaining balance projections
- Monthly withdrawal optimization

### 👤 User Account Management
- Secure user registration & login
- Password reset with email verification
- JWT token-based authentication
- Persistent user sessions
- Personal watchlist management

### ⭐ Watchlist Management
- Save favorite mutual funds
- Dedicated /watchlist page with search & sort
- Bulk clear, per-item remove, and action to fund details
- Add/remove funds with toasts and optimistic updates

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| **Frontend** | React 19, Next.js 15.1.3, Tailwind CSS |
| **Charts & Data Viz** | Recharts, Chart.js, React-ChartJS-2 |
| **Backend** | Next.js API Routes, Node.js |
| **Database** | MongoDB, Mongoose ODM |
| **Authentication** | JWT (jsonwebtoken), bcryptjs |
| **HTTP Client** | Axios |
| **Utilities** | dayjs, ESLint |
| **Deployment** | Vercel-optimized |

---

## 📁 Project Structure

```
growmore/
├── src/
│   ├── app/
│   │   ├── api/                    # API routes
│   │   │   ├── funds/             # Fund data endpoints
│   │   │   ├── auth/              # Authentication routes
│   │   │   ├── watchlist/         # Watchlist management
│   │   │   └── cron/              # Scheduled jobs
│   │   ├── components/             # Reusable React components
│   │   │   ├── Navbar.js
│   │   │   ├── MutualFundList.js
│   │   │   └── Stock3DBackground.js
│   │   ├── mutual-funds/           # Fund listing page
│   │   ├── compare-funds/          # Comparison tool
│   │   ├── sip-calculator/         # SIP calculator
│   │   ├── goal-calculator/        # Goal planner
│   │   ├── swp/                    # SWP calculator
│   │   ├── watchlist/              # Dedicated watchlist page
│   │   ├── login/                  # Login page
│   │   ├── register/               # Registration
│   │   ├── forgot-password/        # Password recovery
│   │   ├── account/                # User dashboard
│   │   ├── globals.css             # Global styles
│   │   └── layout.js               # Root layout
│   ├── lib/
│   │   └── mongodb.js              # MongoDB connection
│   └── models/                      # Database schemas
│       ├── User.js
│       ├── Watchlist.js
│       └── funds.js
├── public/                          # Static assets
├── package.json
├── tailwind.config.js               # Tailwind configuration
├── next.config.mjs                  # Next.js configuration
└── jsconfig.json
```

---

## 🔌 API Endpoints

### Authentication
- `POST /api/login` – User login with credentials
- `POST /api/register` – Create new user account
- `POST /api/logout` – Logout user
- `POST /api/forgot-password` – Request password reset
- `POST /api/reset-password` – Reset password with token
- `GET /api/check-login` – Verify authentication status

### Mutual Funds
- `GET /api/funds` – Fetch all mutual funds with pagination
- `GET /api/mutual-funds/[fundId]` – Get detailed fund information
- `POST /api/cron/sync-funds` – Sync latest fund data (scheduled)

### Watchlist
- `GET /api/watchlist` – Get user's saved funds
- `POST /api/watchlist` – Toggle add/remove fund in watchlist

### Account
- `GET /api/account` – Get user profile details

---

## 🎨 Design System

GrowMore uses a modern **Glassmorphic Design** approach with:
- **Color Palette**: Fuchsia (#f43f5e), Pink (#ec4899), Purple, Cyan, Emerald
- **Typography**: Geist font family (Google Fonts)
- **Effects**: Backdrop blur, gradient overlays, smooth transitions
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Animations**: Fade-ins, hover effects, smooth scrolling

### Key UI Components
- Glassmorphic cards with semi-transparent backgrounds
- 3D animated stock market background (homepage)
- Interactive investment calculators with live charts
- Responsive fund comparison dashboard
- Smooth user authentication flows

### SEO & Performance
- App Router metadata for OpenGraph & Twitter
- XML sitemap & robots.txt generated at build
- JSON-LD ready base layout
- Pagination to reduce initial payload and memory
- Image and font optimization via Next.js

---

## 🔐 Security Features

✅ **Password Hashing** – bcryptjs for secure password storage  
✅ **JWT Authentication** – Secure token-based sessions with expiration  
✅ **Input Validation** – Client and server-side validation  
✅ **MongoDB Connection** – Connection pooling and error handling  
✅ **HTTP Security** – Secure headers and CORS configuration  

---

## 📊 External APIs & Data Sources

- **MFAPI** – Indian mutual fund real-time data
  - Endpoint: `https://api.mfapi.in/mf`
  - Usage: Live fund listings, NAV data, historical performance
  - Updated: Real-time via cron jobs

---

## 🚀 Deployment Guide

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Connect repository to [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy with one click

### Environment Variables Required

```env
# Production
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=your_secure_jwt_secret_key
NEXT_PUBLIC_API_URL=https://your-domain.com

# Optional
NODE_ENV=production
```

### Docker Deployment

```bash
docker build -t growmore .
docker run -p 3000:3000 --env-file .env.production growmore
```

---

## 📚 Available Scripts

```bash
# Development
npm run dev          # Start dev server with hot reload (port 3000)

# Production
npm run build        # Create optimized production build
npm start           # Run production server

# Code Quality
npm run lint        # Run ESLint to check code quality

# Database
npm run db:seed     # Seed database with initial data (if available)
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
   ```bash
   git clone https://github.com/yourusername/growmore.git
   ```

2. Create a feature branch
   ```bash
   git checkout -b feature/amazing-feature
   ```

3. Commit your changes
   ```bash
   git commit -m 'Add amazing feature'
   ```

4. Push to the branch
   ```bash
   git push origin feature/amazing-feature
   ```

5. Open a Pull Request

### Development Guidelines
- Follow existing code style (ESLint configured)
- Write descriptive commit messages
- Test features before submitting PR
- Update documentation as needed

---

## 🐛 Known Issues & Roadmap

### Current Limitations
- Fund data updates via cron job (not real-time)
- Mobile app version in planning stage
- Email notifications coming soon

### Planned Features
- 📱 Mobile app (React Native)
- 📧 Email alerts for fund performance
- 🤖 AI-powered fund recommendations
- 📈 Advanced portfolio analytics
- 💬 Community forum for investors

---

## 📝 License

This project is licensed under the **MIT License**. You are free to use, modify, and distribute this software.

See the LICENSE file for complete terms.

---

## 👨‍💻 Author

**Mohil** – Full Stack Developer  

- GitHub: [your-github-profile](https://github.com/yourusername)
- Portfolio: [your-portfolio.com](https://yourportfolio.com)
- Email: your.email@example.com

---

## 🙏 Acknowledgments & Credits

- **MFAPI Team** – For providing free mutual fund API
- **Vercel** – For amazing Next.js hosting platform
- **Tailwind Labs** – For utility-first CSS framework
- **Recharts Team** – For beautiful React charting library
- **MongoDB** – For reliable cloud database
- **Next.js Community** – For excellent documentation and support

---

## 📞 Support & Contact

Have questions or need help? Reach out!

- 📧 **Email**: your.email@example.com
- 🐛 **Report Bugs**: [GitHub Issues](https://github.com/yourusername/growmore/issues)
- 💬 **Discussions**: [GitHub Discussions](https://github.com/yourusername/growmore/discussions)
- 🌐 **Website**: [growmore-live.com](https://growmore-live.com)

---

## 💡 Tips for Users

- **Start with SIP Calculator** to understand compound growth
- **Use Goal Calculator** to plan specific financial targets
- **Compare Funds** before investing your money
- **Add to Watchlist** to track funds over time
- **Review Goals Quarterly** to stay on track

---

<div align="center">

### ⭐ If you found this project helpful, please give it a star! ⭐

**Built with ❤️ for Indian Investors**

*Making investment decisions simple, transparent, and accessible to everyone.*

</div>
