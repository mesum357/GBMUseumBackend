# GB Museum Backend API

Backend API for the GB Museum Website built with Node.js, Express, TypeScript, and MongoDB (Mongoose).

## Features

- RESTful API for managing museum content
- MongoDB database with Mongoose ODM
- JWT-based authentication
- CRUD operations for:
  - Blogs
  - Gallery items and categories
  - Heroes
  - Library books and reviews
- Admin dashboard statistics
- Full TypeScript support
- Error handling middleware
- CORS configuration

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

## Installation

1. Navigate to the Backend directory:
```bash
cd Backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the Backend directory:
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/gb-museum

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# Admin Default Credentials (Change in production)
ADMIN_EMAIL=admin@gbmuseum.com
ADMIN_PASSWORD=admin123

# CORS Configuration
FRONTEND_URL=http://localhost:5173
ADMIN_PANEL_URL=http://localhost:5174
```

4. Make sure MongoDB is running on your system.

## Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm run build
npm start
```

## Seeding Admin User

To create the default admin user, run:
```bash
npx ts-node src/scripts/seedDatabase.ts
```

This will create an admin user with the credentials specified in your `.env` file.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Blogs
- `GET /api/blogs` - Get all blogs (paginated)
- `GET /api/blogs/:id` - Get blog by ID
- `GET /api/blogs/category/:category` - Get blogs by category
- `GET /api/blogs/search?q=query` - Search blogs
- `POST /api/blogs` - Create blog (Protected)
- `PUT /api/blogs/:id` - Update blog (Protected)
- `DELETE /api/blogs/:id` - Delete blog (Protected)

### Gallery
- `GET /api/gallery/items` - Get all gallery items
- `GET /api/gallery/items/:id` - Get gallery item by ID
- `GET /api/gallery/items/category/:categoryId` - Get items by category
- `GET /api/gallery/items/search?q=query` - Search gallery items
- `GET /api/gallery/categories` - Get all categories
- `POST /api/gallery/items` - Create gallery item (Protected)
- `PUT /api/gallery/items/:id` - Update gallery item (Protected)
- `DELETE /api/gallery/items/:id` - Delete gallery item (Protected)
- `POST /api/gallery/categories` - Create category (Protected)
- `PUT /api/gallery/categories/:id` - Update category (Protected)
- `DELETE /api/gallery/categories/:id` - Delete category (Protected)

### Heroes
- `GET /api/heroes` - Get all heroes
- `GET /api/heroes/:id` - Get hero by ID
- `GET /api/heroes/category/:category` - Get heroes by category
- `GET /api/heroes/search?q=query` - Search heroes
- `POST /api/heroes` - Create hero (Protected)
- `PUT /api/heroes/:id` - Update hero (Protected)
- `DELETE /api/heroes/:id` - Delete hero (Protected)

### Library
- `GET /api/library` - Get all books
- `GET /api/library/:id` - Get book by ID
- `GET /api/library/category/:category` - Get books by category
- `GET /api/library/search?q=query` - Search books
- `POST /api/library` - Create book (Protected)
- `PUT /api/library/:id` - Update book (Protected)
- `DELETE /api/library/:id` - Delete book (Protected)
- `POST /api/library/:id/reviews` - Add review to book
- `PUT /api/library/:id/reviews/:reviewId` - Update review (Protected)
- `DELETE /api/library/:id/reviews/:reviewId` - Delete review (Protected)

### Admin
- `GET /api/admin/dashboard` - Get dashboard statistics (Protected)

## Authentication

Protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

To obtain a token, use the login endpoint:
```json
POST /api/auth/login
{
  "email": "admin@gbmuseum.com",
  "password": "admin123"
}
```

Response:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "...",
      "email": "admin@gbmuseum.com",
      "name": "Admin User",
      "role": "admin"
    },
    "token": "jwt-token-here"
  }
}
```

## Project Structure

```
Backend/
├── src/
│   ├── config/
│   │   └── database.ts          # MongoDB connection
│   ├── controllers/
│   │   ├── adminController.ts
│   │   ├── authController.ts
│   │   ├── blogController.ts
│   │   ├── galleryController.ts
│   │   ├── heroController.ts
│   │   └── libraryController.ts
│   ├── middleware/
│   │   ├── auth.ts              # JWT authentication
│   │   └── errorHandler.ts      # Error handling
│   ├── models/
│   │   ├── Blog.ts
│   │   ├── Gallery.ts
│   │   ├── Hero.ts
│   │   ├── Library.ts
│   │   └── User.ts
│   ├── routes/
│   │   ├── adminRoutes.ts
│   │   ├── authRoutes.ts
│   │   ├── blogRoutes.ts
│   │   ├── galleryRoutes.ts
│   │   ├── heroRoutes.ts
│   │   └── libraryRoutes.ts
│   ├── scripts/
│   │   └── seedDatabase.ts      # Database seeding script
│   └── server.ts                # Express server setup
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Development

### Type Checking
```bash
npm run type-check
```

### Building
```bash
npm run build
```

## Environment Variables

- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (development/production)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `JWT_EXPIRE` - JWT token expiration time
- `ADMIN_EMAIL` - Default admin email
- `ADMIN_PASSWORD` - Default admin password
- `FRONTEND_URL` - Frontend URL for CORS
- `ADMIN_PANEL_URL` - Admin panel URL for CORS

## Security Notes

- Change the default admin credentials in production
- Use a strong JWT_SECRET in production
- Configure CORS properly for production
- Use environment variables for sensitive data
- Never commit `.env` file to version control

## License

ISC

