# 🏠 Digital Housing Platform

A full-featured real estate platform built with **React**, **Tailwind CSS**, and **Vite** that enables users to rent and buy properties online.

---

## ✨ Features

### 🔐 Three User Roles

#### 1️⃣ **Admin** (Full System Control)
- **Dashboard Overview**: View stats for users, sellers, properties, orders, and revenue
- **User Management**: View, edit, suspend, delete, and manage all users and sellers
- **Property Management**: View, preview, and delete all properties across the platform
- **Order Management**: View and manage ALL orders from all customers and sellers
- **Full Access**: Complete control over the entire platform

#### 2️⃣ **Seller** (Property Listing & Management)
- **Subscription Required**: Must purchase a plan (Weekly/Monthly/Yearly) to access the platform
- **Property Management**: Add, edit, delete, and manage property listings with:
  - Title, description, location, price
  - Type (Rent/Sale) and Category (Apartment/Normal House/Ghetto)
  - Rooms, bathrooms, area (sqft)
  - Multiple photos and amenities
  - Featured property option
- **Orders Dashboard**: View and manage ONLY orders for their own properties
  - Approve or reject customer orders
  - View customer messages and contact info
- **Messaging System**: Direct communication with customers
- **Plan Management**: View plan status, expiry date, and renew subscription

#### 3️⃣ **Customer** (Browse & Order Properties)
- **Browse Properties**: Search and filter by:
  - Type (Rent/Sale)
  - Category (Apartment/Normal House/Ghetto)
  - Price range
  - Location
- **Property Details**: View full property information with photos, amenities, and seller info
- **Place Orders**: Send inquiries and order requests to sellers
- **Order Tracking**: View status of all orders (Pending/Approved/Rejected)
- **Messaging**: Chat directly with sellers about properties

---

## 🎨 Design & Technology

- **Frontend**: React 18 with React Router v6
- **Styling**: Tailwind CSS with custom design system
- **Icons**: Lucide React
- **Build Tool**: Vite
- **State Management**: React Context API
- **Data Persistence**: LocalStorage (simulates backend)
- **Responsive**: Fully mobile-friendly design

---

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ installed
- npm or yarn package manager

### Installation

```bash
# Navigate to project directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The app will run at `http://localhost:5173`

---

## 🔑 Demo Credentials

### Admin Account
- **Email**: `admin@digitalhousing.com`
- **Password**: `admin123`
- **Access**: Full platform control

### Seller Account
- **Email**: `seller@test.com`
- **Password**: `seller123`
- **Access**: Property management, orders, messaging
- **Plan**: Monthly (Active until 2025-12-01)

### Customer Account
- **Email**: `customer@test.com`
- **Password**: `customer123`
- **Access**: Browse properties, place orders, messaging

---

## 📋 Key Features Breakdown

### 🏘️ Property Categories
- **For Rent** or **For Sale**
- **Sub-categories**:
  - Apartment
  - Normal House
  - Ghetto (Budget-friendly)

### 💳 Seller Payment Plans
- **Weekly**: $9.99 (7 days access)
- **Monthly**: $29.99 (30 days access) - Most Popular
- **Yearly**: $199.99 (365 days access) - Best Value

### 📊 Admin Dashboard Features
- Real-time statistics and analytics
- User management (edit, suspend, delete)
- Property oversight and moderation
- Order management and approval system
- Revenue tracking

### 🏠 Seller Dashboard Features
- Property CRUD operations
- **Dedicated Orders Page**: View ONLY their own property orders
- Order approval/rejection workflow
- Customer messaging system
- Plan status and renewal alerts
- Analytics for their listings

### 🛒 Customer Dashboard Features
- Advanced property search and filtering
- Property detail modal with full information
- Order placement with custom messages
- Order status tracking
- Direct seller communication

### 💬 Messaging System
- Real-time chat interface
- Conversation history
- Property-specific discussions
- Seller-customer direct communication

---

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable components
│   │   ├── Navbar.jsx
│   │   ├── HouseCard.jsx
│   │   └── ProtectedRoute.jsx
│   ├── context/             # Global state management
│   │   └── AppContext.jsx
│   ├── data/                # Mock data
│   │   └── mockData.js
│   ├── pages/               # Page components
│   │   ├── Landing.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Payment.jsx
│   │   ├── admin/           # Admin pages
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── AdminOverview.jsx
│   │   │   ├── AdminUsers.jsx
│   │   │   ├── AdminHouses.jsx
│   │   │   └── AdminOrders.jsx
│   │   ├── seller/          # Seller pages
│   │   │   ├── SellerDashboard.jsx
│   │   │   ├── SellerOverview.jsx
│   │   │   ├── SellerHouses.jsx
│   │   │   ├── SellerOrders.jsx    ← NEW: Dedicated orders page
│   │   │   ├── SellerAddHouse.jsx
│   │   │   └── SellerMessages.jsx
│   │   └── customer/        # Customer pages
│   │       ├── CustomerDashboard.jsx
│   │       ├── CustomerOverview.jsx
│   │       ├── CustomerListings.jsx
│   │       ├── CustomerOrders.jsx
│   │       └── CustomerMessages.jsx
│   ├── App.jsx              # Main app with routing
│   ├── main.jsx             # Entry point
│   └── index.css            # Global styles
├── tailwind.config.js       # Tailwind configuration
├── vite.config.js           # Vite configuration
└── package.json             # Dependencies
```

---

## 🎯 User Flows

### Seller Registration & Access Flow
1. Register as Seller
2. Redirected to Payment page
3. Choose plan (Weekly/Monthly/Yearly)
4. Complete payment (demo - any card details work)
5. Access granted to Seller Dashboard
6. Add properties and manage orders

### Customer Order Flow
1. Browse available properties
2. Filter by type, category, price
3. View property details
4. Place order with message
5. Track order status
6. Communicate with seller via messages

### Admin Management Flow
1. Login as Admin
2. View platform statistics
3. Manage users (edit/suspend/delete)
4. Moderate properties
5. Oversee ALL orders from all sellers
6. Monitor platform health

---

## 🔒 Security Features

- Role-based access control (RBAC)
- Protected routes with authentication
- Seller plan validation before access
- Account suspension system
- Secure password handling (demo mode)

---

## 🎨 Design Highlights

- **Modern UI**: Clean, professional design with smooth animations
- **Color Scheme**: 
  - Primary: Blue (#3b82f6)
  - Gold accents for premium features
  - Role-specific colors (Admin: Red, Seller: Gold, Customer: Green)
- **Responsive**: Mobile-first design, works on all devices
- **Accessibility**: Semantic HTML, proper ARIA labels
- **UX**: Intuitive navigation, clear CTAs, helpful feedback

---

## 📦 Key Dependencies

```json
{
  "react": "^18.3.1",
  "react-dom": "^18.3.1",
  "react-router-dom": "^7.1.3",
  "lucide-react": "^0.468.0",
  "tailwindcss": "^3.4.17"
}
```

---

## 🚧 Future Enhancements

- Real backend API integration
- Image upload functionality
- Payment gateway integration (Stripe/PayPal)
- Email notifications
- Advanced analytics dashboard
- Property comparison feature
- Favorites/Wishlist
- Reviews and ratings system
- Map integration for property locations
- Multi-language support

---

## 📝 Notes

- **Data Persistence**: All data is stored in browser LocalStorage
- **Demo Payment**: Payment system is simulated - any card details will work
- **Sample Data**: Platform comes pre-loaded with demo properties and users
- **Reset Data**: Clear browser LocalStorage to reset to initial state

---

## 🎓 Key Differences: Seller vs Admin Orders

### 👨‍💼 **Seller Orders** (`/seller/orders`)
- **Scope**: ONLY orders for properties owned by that seller
- **Filter**: `orders.filter(o => o.sellerId === currentUser.id)`
- **Actions**: Approve/Reject their own orders
- **Access**: Dedicated "Orders" page in seller sidebar
- **Badge**: Shows pending order count in sidebar

### 🛡️ **Admin Orders** (`/admin/orders`)
- **Scope**: ALL orders across the entire platform
- **Filter**: No filter - sees everything
- **Actions**: Full order management, can reset status
- **Access**: Admin dashboard orders section
- **Purpose**: Platform oversight and moderation

---

## 👨‍💻 Developer

Built with ❤️ using React, Tailwind CSS, and modern web technologies.

---

## 📄 License

This is a demo project for educational purposes.

---

## 🆘 Support

For issues or questions, please check the code comments or review the component structure.

**Happy House Hunting! 🏡**
