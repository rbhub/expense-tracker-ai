# 💰 Expense Tracker

A modern, professional expense tracking web application built with Next.js 14, TypeScript, and Tailwind CSS. Track your personal finances with an intuitive interface and comprehensive analytics.

## ✨ Features

### Core Functionality
- ✅ Add expenses with date, amount, category, and description
- ✅ View expenses in a clean, organized list
- ✅ Edit and delete existing expenses
- ✅ Filter expenses by date range, category, and search terms
- ✅ Data persistence using localStorage

### Categories
- 🍽️ Food
- 🚗 Transportation
- 🎬 Entertainment
- 🛍️ Shopping
- 📄 Bills
- 💼 Other

### Dashboard & Analytics
- 📊 Dashboard with spending summaries
- 📈 Visual charts showing spending patterns by category
- 📅 Monthly spending trends
- 🏷️ Top spending categories
- 💳 Recent expenses overview
- 📋 Export expenses to CSV

### Technical Features
- 🎨 Modern, responsive design
- 📱 Mobile-friendly interface
- ⚡ Fast performance with Next.js 14
- 🔒 Type-safe with TypeScript
- 🎯 Form validation
- 🌐 Progressive Web App capabilities
- 💾 Local data storage

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed on your machine
- npm or yarn package manager

### Installation

1. **Clone or navigate to the project directory**
   ```bash
   cd expense-tracker-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🎯 How to Use

### Adding Expenses
1. Navigate to the "Add Expense" tab
2. Fill in the expense details:
   - Amount (required, must be positive)
   - Description (required, max 100 characters)
   - Category (select from predefined categories)
   - Date (cannot be in the future)
3. Click "Add Expense" to save

### Viewing and Managing Expenses
1. Go to the "Expenses" tab to see all your expenses
2. Use the filters to narrow down expenses:
   - Search by description or category
   - Filter by category
   - Set date ranges
3. Click on any expense to edit it
4. Use the delete button (🗑️) to remove expenses
5. Export your data using the "Export" button

### Dashboard Analytics
1. Visit the "Dashboard" tab for overview cards showing:
   - Total expenses
   - This month's spending
   - Average expense amount
   - Number of categories used
2. View top spending categories with visual progress bars
3. See your most recent expenses

### Visual Analytics
1. Go to the "Analytics" tab for charts and graphs:
   - Pie chart showing spending distribution by category
   - Bar chart comparing category totals
   - Line chart showing monthly spending trends (last 6 months)

## 🏗️ Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx          # Main page component
├── components/            # React components
│   ├── Dashboard.tsx      # Dashboard with summary cards
│   ├── EditExpenseModal.tsx # Modal for editing expenses
│   ├── ExpenseCharts.tsx  # Charts and analytics
│   ├── ExpenseForm.tsx    # Form for adding/editing expenses
│   ├── ExpenseList.tsx    # List with filters and search
│   └── Navigation.tsx     # Main navigation component
├── contexts/              # React contexts
│   └── ExpenseContext.tsx # Global state management
├── lib/                   # Utility functions
│   ├── constants.ts       # App constants
│   ├── storage.ts        # localStorage operations
│   └── utils.ts          # Helper functions
└── types/                # TypeScript type definitions
    └── expense.ts        # Expense-related types
```

## 🧪 Testing Your Application

### Adding Sample Data
1. Add a few test expenses with different categories
2. Try different amounts and dates
3. Test the validation by entering invalid data
4. Use the filter and search functionality

### Testing Features
- ✅ Form validation (try submitting empty fields)
- ✅ Edit functionality (click on any expense)
- ✅ Delete functionality (confirm deletion works)
- ✅ Filtering and search
- ✅ Export to CSV
- ✅ Mobile responsiveness (resize your browser)
- ✅ Data persistence (refresh the page to see if data persists)

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🎨 Customization

### Adding New Categories
1. Edit `src/lib/constants.ts`
2. Add new categories to `EXPENSE_CATEGORIES` array
3. Add corresponding colors in `CATEGORY_COLORS`
4. Add emojis in `CATEGORY_ICONS`

### Styling
- The app uses Tailwind CSS for styling
- Global styles are in `src/app/globals.css`
- Component-specific styles are inline with Tailwind classes

## 📱 Mobile Experience

The application is fully responsive and works great on mobile devices:
- Touch-friendly navigation
- Optimized forms for mobile input
- Responsive charts and tables
- Mobile-first design approach

## 💾 Data Storage

- All data is stored locally in your browser's localStorage
- No data is sent to external servers
- Export functionality allows you to backup your data
- Data persists across browser sessions

## 🔒 Privacy & Security

- All data stays on your device
- No external API calls for storing personal data
- No tracking or analytics
- Open source and transparent

## 🚀 Production Deployment

To deploy this application:

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Deploy to your preferred platform**
   - Vercel (recommended for Next.js)
   - Netlify
   - AWS Amplify
   - Or any static hosting service

## 📝 Notes

- This is a demo application using localStorage for data persistence
- For production use, consider integrating with a proper database
- The application works offline once loaded
- Data is automatically saved when you add, edit, or delete expenses

## 🤝 Contributing

This is a sample project, but feel free to fork and enhance it with additional features!

---

Built with ❤️ using Next.js 14, TypeScript, and Tailwind CSS
