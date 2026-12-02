# Sri Mukuntha Silks

Build a premium, production-ready, full-stack luxury saree e-commerce website called "Sri Mukuntha Silks".

TECH STACK

Frontend:

- React 19 + Vite

- Tailwind CSS

- Framer Motion

- React Router DOM

- Axios

- Lucide React Icons

- Swiper.js

- React Hot Toast

Backend:

- Node.js

- Express.js

- MongoDB Atlas using Mongoose

- Multer

- JWT Authentication

- bcrypt

- dotenv

- cors

Database:

- MongoDB Atlas

GENERAL REQUIREMENTS

Build a real luxury e-commerce website.

The website should feel like Louis Vuitton, Dior, Tanishq, Pothys and RMKV level premium.

No cheap looking UI.

Everything should use smooth animations.

Dark maroon

Gold

White

Cream

Luxury gradients

Use glassmorphism only where suitable.

Rounded cards.

Smooth hover animations.

Premium typography.

Responsive for

Desktop

Tablet

Mobile

------------------------------------------------

LOADING SCREEN

When the website opens

DO NOT show homepage immediately.

Instead

Play the uploaded promo video automatically.

The uploaded video should cover the entire screen.

Video autoplay.

Muted.

No controls.

Cannot skip for first few seconds.

When video ends

Fade smoothly into homepage.

Video transition must feel cinematic.

------------------------------------------------

HEADER

Sticky Header

Transparent at top.

Turns solid while scrolling.

Contains

Logo

Sri Mukuntha Silks

Search Bar

Categories Dropdown

Wishlist

Cart

Track Order

Login

Offers

About

Contact

------------------------------------------------

HOME PAGE HERO

Luxury hero section.

Large model wearing Kanchipuram Silk Saree.

Elegant Tamil ambience.

Animated gold particles.

Background blur.

Luxury typography.

Buttons

Explore Collection

Shop Now

Below hero

Features

Premium Silk

Trusted Since ...

100% Original

Pan India Delivery

Secure Payment

------------------------------------------------

COLLECTION SECTION

Beautiful cards.

Categories

Kanchipuram Silk

Soft Silk

Cotton Sarees

Linen Sarees

Wedding Collection

Bridal Collection

Party Wear

Designer Collection

Festival Collection

Fancy Sarees

Each category has

Image

Title

Description

Hover Animation

------------------------------------------------

DATABASE

Connect to MongoDB using Mongoose.

Read the MongoDB connection string from the MONGODB_URI environment variable in an .env file.

Do NOT hard-code database credentials.

Database Name

SriMukunthaSilks

Collection

Sarees

------------------------------------------------

SAREE DOCUMENT

Each Saree contains

title

description

price

discountPrice

category

subCategory

brand

color

fabric

occasion

stock

sizes

rating

reviews

mainImage

galleryImages

isFeatured

isTrending

isNewArrival

createdAt

updatedAt

------------------------------------------------

IMPORTANT

DO NOT hardcode sarees.

Read every saree dynamically from MongoDB.

Display live data.

------------------------------------------------

PRODUCT GRID

Beautiful Premium Cards

Image

Hover Zoom

Quick View

Wishlist

Add to Cart

Price

Offer Price

Discount Badge

Rating

------------------------------------------------

FILTERS

Category

Price

Color

Fabric

Occasion

Availability

Newest

Popular

Featured

------------------------------------------------

SEARCH

Instant search.

Suggestions while typing.

------------------------------------------------

PRODUCT PAGE

Large image gallery.

Zoom.

Image thumbnails.

Specifications.

Reviews.

Related Products.

Recently Viewed.

Add to Cart.

Buy Now.

------------------------------------------------

ANIMATIONS

Framer Motion

Fade

Scale

Slide

Luxury transitions

Parallax scrolling

------------------------------------------------

ABOUT PAGE

History

Mission

Vision

Tamil Nadu Heritage

Premium showroom gallery

------------------------------------------------

CONTACT PAGE

Google Map

Address

Phone

WhatsApp

Email

Contact Form

------------------------------------------------

FOOTER

Luxury footer.

Quick Links

Collections

Social Media

Newsletter

Copyright

------------------------------------------------

ADMIN PANEL

Separate Admin Login.

Dashboard.

Statistics.

Orders.

Customers.

Products.

Categories.

Offers.

------------------------------------------------

ADMIN FEATURES

Add Saree

Edit Saree

Delete Saree

Upload Images

Update Stock

Manage Categories

Manage Offers

Manage Orders

------------------------------------------------

IMAGE STORAGE

Images are stored in MongoDB (or GridFS if implemented).

The website should retrieve the image URLs or stored image references from MongoDB and render them dynamically.

Every image shown on the website should come from the database.

------------------------------------------------

API

GET Products

POST Product

PUT Product

DELETE Product

Search Product

Filter Product

Category Product

Trending Product

Featured Product

------------------------------------------------

CART

Persistent Cart

Quantity

Coupon

Shipping

Tax

Grand Total

------------------------------------------------

CHECKOUT

Address

Payment

Order Summary

Success Page

------------------------------------------------

LOGIN

Customer Login

Register

Forgot Password

JWT Authentication

------------------------------------------------

ORDER

Order History

Invoice

Track Order

------------------------------------------------

SEO

Meta Tags

OpenGraph

Fast Loading

Lazy Images

Code Splitting

------------------------------------------------

PERFORMANCE

Use React Lazy

Optimized Images

Fast APIs

Pagination

Infinite Scroll

------------------------------------------------

RESPONSIVE

Perfect on

Desktop

Laptop

Tablet

Mobile

------------------------------------------------

UI QUALITY

Everything should look like a real luxury silk showroom website.

Use realistic silk textures.

Elegant shadows.

Premium spacing.

Luxury animations.

Professional color palette.

No placeholder UI.

No dummy layout.

Everything should feel complete.

Generate clean, modular, production-ready code with proper folder structure, reusable React components, REST APIs, Mongoose models, and clear comments where necessary.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b4caa3f7-32a8-4c20-9e12-6da2f387a608).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Enquiries and Admin Dashboard

Customer enquiries are stored in the MongoDB Atlas database `SriMukunthaSilks`,
in the `user` collection. Customer accounts and long-lived customer session
hashes are stored separately in `customers` and `customer_sessions`. Orders are
stored in `orders`, and admin session hashes are stored in `admin_sessions`.
Configure the following variables in your server-local `.env` file (never
commit that file):

```env
MONGODB_URI=mongodb+srv://<database-user>:<url-encoded-database-password>@<cluster-host>/?retryWrites=true&w=majority
MONGODB_ADMIN_USERNAME=your-admin-id
MONGODB_ADMIN_PASSWORD=your-admin-password
```

URL-encode any special characters in the MongoDB user's password. Set the
MongoDB Atlas network access rules to allow the server running this application
and grant the database user access to the `SriMukunthaSilks` database. The
checkout UPI payee address is configured in `src/lib/brand.ts`.
Administrators sign in at `/admin`. Sessions use a random HttpOnly,
SameSite=Strict cookie, with only a SHA-256 token hash stored in MongoDB; they
expire after eight hours. The public enquiry endpoint can submit new records,
while viewing, updating, and deleting enquiries requires an authenticated
administrator session.

Customers register and sign in at `/login` with their mobile number and
password. Passwords are stored as salted scrypt hashes; customer session tokens
are stored hashed in MongoDB and remain valid for up to one year or until the
customer signs out. `/account` shows the customer's own orders and delivery
progress. Only the authenticated customer can read their order history.

Checkout calculates the final amount on the server, saves the order as
`payment_verification_pending`, and opens a UPI deep link for the configured
payee. UPI apps do not provide this app with a trusted payment confirmation;
the QR code is shown alongside the pay link. An administrator must verify
payment in `/admin` before the order is marked successful, then advances the
delivery status from confirmed to packed to courier successful.
