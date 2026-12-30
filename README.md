# 🛍️ Bechedaw

### 🤝 Buy • Sell • Connect

**Bechedaw** is a community-driven online marketplace designed to make buying and selling simple, accessible, and trustworthy. It connects buyers and sellers through a modern digital platform where users can discover products, explore listings, manage transactions, and interact with an AI-powered marketplace assistant.

With dedicated experiences for buyers, sellers, and administrators, Bechedaw provides a structured marketplace ecosystem with seller verification, product management, secure payments, customer reviews, and centralized administration.

## 🌐 Live Application

- **🚀 Live Website:** https://bechedaw-client-five-sigma.vercel.app
- **💻 Client Repository:** https://github.com/ImtiajulNihan0699/bechedaw-client
- **⚙️ Server Repository:** https://github.com/ImtiajulNihan0699/bechedaw-server

---

## 👥 User Roles & Capabilities

### 🛒 1. Buyer
- Create an account and securely sign in.
- Explore products across different categories.
- Search, filter, sort, and navigate marketplace listings.
- View detailed product information and seller profiles.
- Place orders and complete online payments through Stripe.
- Track orders and view purchase history.
- Submit product reviews and ratings for eligible purchases.
- Discover relevant products with the Bechedaw Assistant.

### 🏪 2. Seller
- Apply for seller privileges through the seller application process.
- Access seller features after administrator approval.
- Create and manage product listings.
- Update product details, pricing, images, and availability.
- Manage orders received from buyers.
- Monitor marketplace activities through a dedicated seller dashboard.

### 🛡️ 3. Administrator
- Access a dedicated administration dashboard.
- Manage users and marketplace roles.
- Review, approve, or reject seller applications.
- Manage product categories.
- Monitor and moderate marketplace listings.
- Oversee orders and payment activities.
- Maintain marketplace integrity and manage platform operations.

---

## ✨ Key Features

- 🔐 **Role-Based Access Control:** Dedicated permissions and dashboards for buyers, sellers, and administrators.
- 🔑 **Secure Authentication:** Email and password authentication with Google sign-in, powered by Better Auth.
- ✅ **Seller Verification:** An application and approval workflow to maintain marketplace trust.
- 🛍️ **Product Marketplace:** Comprehensive listing management with product images, descriptions, pricing, and seller information.
- 🔎 **Advanced Product Discovery:** Search, category filtering, sorting, and pagination.
- 💳 **Stripe Payment Integration:** Secure online checkout and payment verification.
- 🤖 **Bechedaw Assistant:** An AI-powered shopping assistant that uses actual marketplace listing information to help users discover relevant products.
- 📦 **Order Management:** Dedicated order management experiences for buyers and sellers.
- ⭐ **Reviews & Ratings:** Customer feedback functionality for eligible purchases.
- 📊 **Administrative Analytics:** Centralized marketplace oversight and activity monitoring.
- 📱 **Responsive Design:** An interface designed for desktop, tablet, and mobile devices.
- 🌓 **Theme Support:** Light and dark themes for a comfortable browsing experience.

---

## 🧰 Technology Stack

### 🎨 Frontend

| Technology | Purpose |
|---|---|
| ▲ Next.js | Application framework |
| ⚛️ React | User interface |
| 📘 TypeScript | Type safety |
| 🎨 Tailwind CSS | Styling |
| 🧩 shadcn/ui | UI components |
| 🔐 Better Auth | Authentication |
| 🍃 MongoDB | Database connectivity |
| 💳 Stripe | Payment integration |
| 🎬 Motion | Animations |
| 🎯 Lucide React | Icons |

### ⚙️ Backend

| Technology | Purpose |
|---|---|
| 🟢 Node.js | JavaScript runtime |
| 🚀 Express.js | REST API framework |
| 🍃 MongoDB | Database |
| 🔐 Better Auth JWT Integration | Authentication token integration |
| 🔑 jose | JWT verification |
| 💳 Stripe | Payment processing |
| 🛡️ Helmet | HTTP security headers |

### ☁️ Database & Deployment
- 🍃 **Database:** MongoDB Atlas
- ▲ **Frontend Hosting:** Vercel
- ▲ **Backend Hosting:** Vercel

---

## 🔐 Authentication & Security

Bechedaw uses Better Auth to manage user authentication, supporting email/password registration, sign-in, and Google authentication.

The platform implements role-based authorization for buyers, sellers, and administrators. Protected operations are verified on the server, ensuring that users can only access functionality permitted by their assigned roles.

Seller privileges are granted through an administrator-controlled approval process.

## 💳 Payment System

Stripe powers the marketplace checkout experience. Payment processing and verification are handled through the backend to ensure that order and payment operations are not trusted solely by client-side interactions.

## 🤖 Bechedaw Assistant

The Bechedaw Assistant enhances product discovery through AI-powered interaction. It uses real marketplace listing data to provide relevant product information and recommendations, helping users find products available on the platform.

## 🏗️ Project Architecture

Bechedaw is organized into two independent applications:

- 💻 **Client Application:** Responsible for the user interface, authentication experience, marketplace browsing, dashboards, and user interactions.
- ⚙️ **Server Application:** Responsible for REST API services, database operations, role-based authorization, marketplace functionality, and payment processing.

This separation keeps frontend presentation and backend business logic independently organized.

---

## 🧪 Test Credentials

The following accounts are provided for evaluation purposes.

| Role | Email | Password |
|---|---|---|
| 🛡️ Admin | [Admin Email] | [Admin Password] |
| 🛒 Buyer | [Buyer Email] | [Buyer Password] |
| 🏪 Approved Seller | [Seller Email] | [Seller Password] |

*Replace the placeholders with the actual test account credentials before submission.*

---

## 📦 NPM Packages

The project uses packages and supporting libraries from the following ecosystems:

**💻 Client:** Next.js, React, Better Auth, MongoDB, Stripe, Tailwind CSS, shadcn/ui, Motion, Lucide React, TypeScript, and related development dependencies.

**⚙️ Server:** Express.js, MongoDB, Better Auth, jose, Stripe, Helmet, and related Node.js dependencies.

For the complete dependency lists, refer to the package manifests in the respective client and server repositories.

---

## 🎯 Project Objective

Bechedaw aims to create a reliable and user-friendly community marketplace that simplifies product discovery and online transactions while providing sellers with effective listing management tools and administrators with centralized platform control.

By combining role-based access, seller verification, secure payments, customer feedback, and AI-assisted product discovery, Bechedaw brings the essential elements of a modern community marketplace into one platform.

---

### 🤝 Bechedaw — Buy • Sell • Connect

*🛍️ A marketplace built to bring communities closer.*
