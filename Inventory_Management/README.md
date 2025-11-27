# Product Inventory Management System

A complete full-stack MERN (MySQL + Express + React + Node.js) web application for small/medium businesses to manage their product catalog with role-based access, image uploads, search/filter capabilities, and comprehensive audit logs.

## 🎯 Project Overview

This is a production-ready inventory management system featuring:
- **Secure Authentication** - JWT-based auth with httpOnly cookies
- **Role-Based Access Control** - Admin and Manager roles with different permissions
- **Product Management** - Full CRUD operations with image upload support
- **Advanced Search & Filtering** - Search by name, SKU, category, price range, stock status
- **Stock Management** - Track inventory levels with audit logging
- **Dashboard Analytics** - Real-time statistics and insights
- **Audit Logging** - Complete activity tracking for compliance
- **Responsive Design** - Mobile-friendly interface

## 🏗️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL** - Relational database
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Multer** - File upload handling

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **React Hot Toast** - Notifications
- **React Icons** - Icon library

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **MySQL** (v8 or higher) - [Download](https://dev.mysql.com/downloads/)
- **Git** - [Download](https://git-scm.com/)

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd Inventory_Management
```

### 2. Database Setup

**Step 1: Start MySQL Server**
```bash
# Windows (if MySQL is installed as service)
net start MySQL

# Or use MySQL Workbench to start the server
```

**Step 2: Create Database and Tables**
```bash
# Login to MySQL
mysql -u root -p

# Run the schema
mysql -u root -p < backend/database/schema.sql
```

Or use MySQL Workbench:
1. Open MySQL Workbench
2. Connect to your local MySQL server
3. Open `backend/database/schema.sql`
4. Execute the script

### 3. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
copy .env.example .env

# Edit .env file with your MySQL credentials
# Open .env in notepad and update:
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=your_mysql_password
# DB_NAME=inventory_db
# JWT_SECRET=your_secret_key_here

# Run migrations
npm run migrate

# Seed database with sample data
npm run seed

# Start development server
npm run dev
```

Backend will run on **http://localhost:5000**

### 4. Frontend Setup

```bash
# Open new terminal and navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create .env file (optional - uses default proxy)
copy .env.example .env

# Start development server
npm run dev
```

Frontend will run on **http://localhost:5173**

## 🔐 Default Login Credentials

After seeding the database, use these credentials:

### Admin Account
- **Email:** admin@inventory.com
- **Password:** admin123
- **Permissions:** Full access (Users, Products, Categories, Audit Logs)

### Manager Account
- **Email:** manager@inventory.com
- **Password:** manager123
- **Permissions:** Products and Categories only

## 📁 Project Structure

```
Inventory_Management/
├── backend/
│   ├── config/
│   │   └── database.js           # MySQL connection config
│   ├── controllers/
│   │   ├── authController.js     # Authentication logic
│   │   ├── userController.js     # User management
│   │   ├── productController.js  # Product management
│   │   ├── categoryController.js # Category management
│   │   └── auditController.js    # Audit logs
│   ├── middleware/
│   │   ├── auth.js               # JWT verification & authorization
│   │   ├── errorHandler.js       # Global error handler
│   │   └── upload.js             # Multer file upload config
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── productRoutes.js
│   │   ├── categoryRoutes.js
│   │   └── auditRoutes.js
│   ├── database/
│   │   ├── schema.sql            # Database schema
│   │   └── seed.sql              # Sample data
│   ├── scripts/
│   │   ├── migrate.js            # Migration script
│   │   └── seed.js               # Seeding script
│   ├── uploads/                  # Product images storage
│   ├── utils/
│   │   ├── auditLogger.js        # Audit logging utility
│   │   └── validator.js          # Request validation
│   ├── server.js                 # Express app entry point
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Navbar.css
│   │   │   └── PrivateRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # Auth state management
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx   # Public homepage
│   │   │   ├── LoginPage.jsx     # Login page
│   │   │   ├── Dashboard.jsx     # Dashboard with stats
│   │   │   ├── ProductsPage.jsx  # Product management
│   │   │   └── SimplePage.jsx    # Other pages
│   │   ├── services/
│   │   │   ├── api.js            # Axios instance
│   │   │   └── apiService.js     # API calls
│   │   ├── App.jsx               # Main app component
│   │   ├── main.jsx              # Entry point
│   │   └── index.css             # Global styles
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── .env.example
│
└── README.md
```

## 🎨 Features Breakdown

### Landing Page (Public)
- Hero section with call-to-action buttons
- Feature highlights showcasing key capabilities
- Sample product showcase (8 products)
- Customer testimonials
- Footer with links

### Authentication
- Secure JWT-based authentication
- HttpOnly cookies for token storage
- Password hashing with bcrypt
- Login activity tracking

### Dashboard (Role-Based)
- Welcome message with user info
- Quick statistics cards:
  - Total Products
  - Low Stock Items (< 10)
  - Out of Stock Items
  - Total Categories
- Quick action links
- Inventory value calculation

### Product Management
- View products in table format
- Add new products with image upload
- Edit product details
- Soft delete products
- Bulk delete operations
- Search by name, SKU, category
- Filter by:
  - Category
  - Stock status (In Stock / Low / Out)
  - Price range
- Pagination (10 items per page)
- Stock increment/decrement with audit trail

### Category Management (Admin Only)
- Add/Edit/Delete categories
- View product count per category
- Category validation before deletion

### User Management (Admin Only)
- View all users
- Add new managers
- Edit user details
- Block/Unblock users
- View login history

### Audit Logging
- Track all CRUD operations
- User login/logout tracking
- Stock movement history
- Filter logs by:
  - Action type
  - User
  - Date range
  - Table name

## 🔌 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### POST /auth/login
Login user
```json
Request:
{
  "email": "admin@inventory.com",
  "password": "admin123"
}

Response:
{
  "success": true,
  "token": "jwt_token",
  "user": {
    "id": 1,
    "name": "System Admin",
    "email": "admin@inventory.com",
    "role": "admin"
  }
}
```

#### GET /auth/me
Get current user (Protected)

#### POST /auth/logout
Logout user (Protected)

### Product Endpoints

#### GET /products
Get all products with filters (Protected)
Query params: page, limit, search, category, stockStatus, minPrice, maxPrice, sortBy, sortOrder

#### GET /products/public
Get public products (No auth required)

#### GET /products/:id
Get single product (Protected)

#### POST /products
Create product (Protected)
- Multipart/form-data
- Fields: name, sku, description, category_id, price, stock_quantity, image

#### PUT /products/:id
Update product (Protected)

#### DELETE /products/:id
Delete product - soft delete (Protected)

#### POST /products/bulk-delete
Bulk delete products (Protected)
```json
{
  "productIds": [1, 2, 3]
}
```

#### PUT /products/:id/stock
Update product stock (Protected)
```json
{
  "quantity": 10,
  "movement_type": "INCREMENT",
  "reason": "New stock arrival"
}
```

#### GET /products/stats/dashboard
Get dashboard statistics (Protected)

### Category Endpoints

#### GET /categories
Get all categories (Protected)

#### POST /categories
Create category (Admin only)

#### PUT /categories/:id
Update category (Admin only)

#### DELETE /categories/:id
Delete category (Admin only)

### User Endpoints (Admin Only)

#### GET /users
Get all users

#### GET /users/:id
Get single user

#### POST /users
Create user

#### PUT /users/:id
Update user

#### GET /users/login-history
Get login history

### Audit Endpoints

#### GET /audit/logs
Get audit logs (Admin only)
Query params: page, limit, action_type, table_name, user_id, startDate, endDate

#### GET /audit/stock-movements
Get stock movements (Protected)
Query params: page, limit, product_id

## 🗄️ Database Schema

### Users Table
- id, name, email, password, role, is_active, created_at, updated_at

### Categories Table
- id, name, description, is_deleted, created_at, updated_at

### Products Table
- id, name, sku, description, category_id, price, stock_quantity, image_url, is_deleted, created_by, updated_by, created_at, updated_at

### Audit Logs Table
- id, user_id, action_type, table_name, record_id, old_values, new_values, description, ip_address, created_at

### Login History Table
- id, user_id, login_time, logout_time, ip_address, user_agent, status

### Stock Movements Table
- id, product_id, user_id, movement_type, quantity, reason, previous_stock, new_stock, created_at

## 📝 Scripts

### Backend Scripts
```bash
npm run dev      # Start development server with nodemon
npm start        # Start production server
npm run migrate  # Run database migrations
npm run seed     # Seed database with sample data
```

### Frontend Scripts
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

## 🚢 Production Deployment

### Environment Variables

**Backend (.env)**
```env
NODE_ENV=production
PORT=5000
DB_HOST=your_production_db_host
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=inventory_db
JWT_SECRET=your_super_secret_production_key
JWT_EXPIRE=7d
JWT_COOKIE_EXPIRE=7
CLIENT_URL=https://your-frontend-domain.com
```

**Frontend (.env)**
```env
VITE_API_URL=https://your-backend-domain.com/api
```

### Build for Production

**Backend:**
```bash
cd backend
npm install --production
node server.js
```

**Frontend:**
```bash
cd frontend
npm run build
# Deploy the 'dist' folder to your hosting service
```

### Hosting Options

**Backend:**
- Heroku
- Railway
- Render
- AWS EC2
- DigitalOcean

**Frontend:**
- Vercel
- Netlify
- GitHub Pages
- AWS S3 + CloudFront

**Database:**
- AWS RDS (MySQL)
- DigitalOcean Managed Database
- PlanetScale
- ClearDB (Heroku add-on)

## 🧪 Testing

### Test User Login
1. Start both backend and frontend servers
2. Navigate to http://localhost:5173
3. Click "Login as Admin" or use demo accounts
4. Test all features based on role

### Test Product Operations
1. Login as Manager or Admin
2. Navigate to Products page
3. Add a new product with image
4. Edit product details
5. Update stock levels
6. Delete products

### Test Admin Features
1. Login as Admin
2. Navigate to Users page
3. Create a new manager account
4. Check Audit Logs
5. View login history

## 🔒 Security Features

- Password hashing with bcrypt (10 rounds)
- JWT authentication with httpOnly cookies
- Role-based access control
- Input validation on all endpoints
- SQL injection prevention (parameterized queries)
- XSS protection with helmet
- Rate limiting on API endpoints
- CORS configuration
- Soft delete for data integrity

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 👨‍💻 Author

Built with ❤️ for the MERN Stack Project

## 🙏 Acknowledgments

- React community for excellent documentation
- Express.js for the robust backend framework
- MySQL for reliable data storage
- Vite for blazing fast development experience
