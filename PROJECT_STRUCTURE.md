# Nepali Mart Project Structure

## Backend Structure
```
backend/
├── config/
│   └── db.js                 # Database configuration
├── middleware/
│   ├── auth.js              # Authentication middleware
│   └── isAdmin.js           # Admin authorization middleware
├── models/
│   ├── Cart.js              # Cart model schema
│   ├── Category.js          # Category model schema
│   ├── Order.js             # Order model schema
│   ├── Product.js           # Product model schema
│   └── userModel.js         # User model schema
├── routes/
│   ├── adminRoutes.js       # Admin-specific routes
│   ├── authRoutes.js        # Authentication routes
│   ├── cartRoutes.js        # Cart management routes
│   ├── categoryRoutes.js    # Category management routes
│   ├── orderRoutes.js       # Order management routes
│   ├── productRoutes.js     # Product management routes
│   └── uploadRoutes.js      # File upload routes
├── .env                     # Environment variables
├── index.js                 # Main server file
└── package.json            # Backend dependencies and scripts
```

## Frontend Structure
```
frontend/
├── public/
│   └── favicon.ico          # Site favicon
├── src/
│   ├── components/
│   │   ├── AdminRoute.jsx   # Admin route protection component
│   │   ├── Footer.jsx       # Footer component
│   │   ├── Navbar.jsx       # Navigation bar component
│   │   └── PrivateRoute.jsx # Protected route component
│   ├── context/
│   │   ├── AuthContext.jsx  # Authentication context
│   │   └── CartContext.jsx  # Shopping cart context
│   ├── pages/
│   │   ├── AdminDashboard.jsx  # Admin dashboard page
│   │   ├── Cart.jsx            # Shopping cart page
│   │   ├── Checkout.jsx        # Checkout page
│   │   ├── Home.jsx            # Home page
│   │   ├── Login.jsx           # Login page
│   │   ├── NotFound.jsx        # 404 page
│   │   ├── ProductDetails.jsx  # Product details page
│   │   ├── Products.jsx        # Products listing page
│   │   ├── Profile.jsx         # User profile page
│   │   └── Register.jsx        # Registration page
│   ├── styles/
│   │   ├── main.css           # Global styles
│   │   └── pages.css          # Page-specific styles
│   ├── App.jsx                # Main application component
│   └── main.jsx               # Application entry point
├── .env                       # Frontend environment variables
├── index.html                 # HTML template
├── package.json              # Frontend dependencies and scripts
└── vite.config.js            # Vite configuration
```

## Key Features
- Full-stack e-commerce application
- User authentication and authorization
- Admin dashboard
- Shopping cart functionality
- Product management
- Order processing
- Responsive design
- Modern UI/UX

## Technology Stack
### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- ES Modules

### Frontend
- React
- Vite
- React Router
- Context API
- CSS Modules
- Responsive Design

## Getting Started
1. Clone the repository
2. Install dependencies:
   ```bash
   # Backend
   cd backend
   npm install
   
   # Frontend
   cd frontend
   npm install
   ```
3. Set up environment variables in both `.env` files
4. Start the development servers:
   ```bash
   # Backend
   cd backend
   npm run dev
   
   # Frontend
   cd frontend
   npm run dev
   ```

## Environment Variables
### Backend (.env)
```
PORT=5000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
STRIPE_SECRET_KEY=your_stripe_secret_key
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
``` 