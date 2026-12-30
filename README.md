Bechedaw
Buy • Sell • Connect

Bechedaw is a community-focused online marketplace that brings buyers
and sellers together in one place. Users can discover products, explore
listings, communicate with the marketplace through an AI-powered
assistant, and complete purchases through secure online payments.
Sellers can apply to join the marketplace and manage their listings
after approval, while administrators oversee users, sellers, listings,
categories, orders, and marketplace activity.
Live Application
- Live website: https://bechedaw-client-five-sigma.vercel.app
- Client repository:
  https://github.com/ImtiajulNihan0699/bechedaw-client
- Server repository:
  https://github.com/ImtiajulNihan0699/bechedaw-server
User Roles
Bechedaw supports three main roles:
Buyer
- Browse marketplace listings and categories.
- Search, filter, sort, and explore available products.
- View listing details and seller information.
- Place orders and complete payments.
- View order history.
- Submit reviews and ratings where eligible.
- Use the Bechedaw Assistant to discover relevant listings.
Seller
- Apply to become a seller.
- Access seller features after administrator approval.
- Create and manage product listings.
- Update listing information and availability.
- Manage orders related to their listings.
Administrator
- Access the administration dashboard.
- Review and manage seller applications.
- Manage users and marketplace roles.
- Manage categories and listings.
- Monitor marketplace orders and payments.
- Oversee marketplace activity.
Key Features
- Role-based access: Separate experiences and permissions for
  buyers, sellers, and administrators.
- Authentication: Account registration, sign-in, and Google
  sign-in.
- Seller approval workflow: Seller applications are reviewed
  before seller privileges are granted.
- Marketplace listings: Browse product listings with relevant
  details, images, prices, and seller information.
- Discovery tools: Search, filtering, sorting, and pagination to
  help users find products.
- Secure checkout: Stripe integration for online payment
  processing.
- AI marketplace assistant: Bechedaw Assistant helps users
  discover products using marketplace listing information.
- Order management: Buyers and sellers can follow the order
  process through their respective dashboards.
- Reviews and ratings: Buyers can share feedback on eligible
  purchases.
- Administration tools: Manage marketplace users, seller
  applications, categories, listings, orders, and payments.
- Responsive interface: Designed to work across desktop, tablet,
  and mobile screen sizes.
Technology Stack
Client
- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Better Auth
- MongoDB
- Stripe
- Motion
- Lucide React
Server
- Node.js
- Express
- MongoDB
- Better Auth JWT integration
- jose
- Stripe
- Helmet
Deployment
- Vercel
- MongoDB Atlas
Authentication and Authorization
Bechedaw uses Better Auth for authentication, including
email-and-password authentication and Google sign-in. Role-based
authorization distinguishes buyers, sellers, and administrators. Seller
access is subject to administrator approval, and protected operations
are handled through server-side authorization.
Payment Processing
Stripe is used to support marketplace checkout payments. Payment-related
operations are handled by the server so that payment verification and
order processing are not trusted solely to the client.
Bechedaw Assistant
The Bechedaw Assistant is designed to help users discover products from
the marketplace. Its responses are based on actual marketplace listing
information rather than invented product availability or pricing.
Project Repositories
The project is organized into two separate repositories:
- Client: Contains the user interface, authentication experience,
  dashboards, marketplace pages, and client-side interactions.
- Server: Provides the marketplace API, database operations,
  authorization middleware, and payment-related server functionality.
Test Accounts
Use the following accounts for evaluation. Replace the placeholders with
the actual credentials prepared for the submission.

  Role            Email                       Password
  Administrator   \(Admin email\)             \(Admin password\)
Buyer           \(Buyer email\)             \(Buyer password\)
Seller          \(Approved seller email\)   \(Seller password\)

For security, share test credentials only with the assignment evaluator
and do not use personal accounts as demonstration accounts.
NPM Packages
The project uses packages from the following ecosystem and libraries:

Client: Next.js, React, Better Auth, MongoDB, Stripe, Tailwind CSS,
shadcn/ui, Motion, Lucide React, and supporting TypeScript and
development tooling.

Server: Express, MongoDB, Better Auth, jose, Stripe, Helmet, and
supporting Node.js packages.

The client and server repositories contain their respective dependency
manifests with the complete package lists.
Deployment
The client and server are deployed separately on Vercel. The live
application communicates with the deployed server API, while MongoDB
Atlas provides the database service.
Project Purpose
Bechedaw aims to provide a convenient and trustworthy community
marketplace where people can buy and sell products through a role-based
platform. It combines product discovery, seller approval, order
management, online payments, customer feedback, and AI-assisted listing
discovery in one application.
Bechedaw --- Buy • Sell • Connect
