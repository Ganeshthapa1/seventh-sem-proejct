# Nepali-Mart

A full-stack e-commerce application for Nepali handicrafts and products built using the MERN stack (MongoDB, Express, React, Node.js).

## Features

- **User Authentication**: Secure signup, login, and profile management
- **Product Browsing**: Browse through various product categories
- **Shopping Cart**: Add, remove, and modify items in cart
- **Checkout Process**: Streamlined checkout with multiple payment options
- **Order Management**: Track and manage orders
- **Admin Dashboard**: Comprehensive admin panel for product, user, and order management
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

### Frontend
- React.js
- React Router for navigation
- Context API for state management
- CSS for styling
- Axios for API requests
- React Hot Toast for notifications

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JSON Web Tokens for authentication
- Multer for file uploads

## Project Structure

```
nepali-mart/
├── backend/             # Backend Node.js/Express application
│   ├── config/          # Configuration files
│   ├── middleware/      # Custom middleware
│   ├── models/          # Mongoose models
│   ├── routes/          # API routes
│   ├── scripts/         # Utility scripts
│   ├── uploads/         # Uploaded files storage
│   └── index.js         # Entry point
│
├── frontend/            # Frontend React application
│   ├── public/          # Public assets
│   └── src/
│       ├── components/  # Reusable components
│       ├── context/     # Context providers
│       ├── pages/       # Page components
│       ├── services/    # API service functions
│       ├── styles/      # CSS styles
│       └── utils/       # Utility functions
```

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB
- Git

### Installation

1. Clone the repository
   ```bash
   git clone https://github.com/Nirajanoli4567/seventhsemproject.git
   cd seventhsemproject
   ```

2. Install backend dependencies
   ```bash
   cd backend
   npm install
   ```

3. Install frontend dependencies
   ```bash
   cd ../frontend
   npm install
   ```

4. Create a `.env` file in the backend directory with the following variables:
   ```
   MONGODB_URI=your_mongodb_connection_string
   PORT=8088
   JWT_SECRET=your_jwt_secret
   ```

5. Create a `.env` file in the frontend directory with:
   ```
   VITE_API_URL=http://localhost:8088/api
   ```

### Running the Application

1. Start the backend server
   ```bash
   cd backend
   npm run dev
   ```

2. Start the frontend development server
   ```bash
   cd frontend
   npm run dev
   ```

3. Access the application at `http://localhost:5173`

## Contributors

- [Nirajanoli4567](https://github.com/Nirajanoli4567)

## License

This project is licensed under the MIT License. 