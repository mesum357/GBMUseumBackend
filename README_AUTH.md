# Admin Authentication Setup

## Environment Variables

The admin panel uses credentials from the `.env` file. Make sure you have these variables set:

```env
ADMIN_EMAIL=admin@gbmuseum.com
ADMIN_PASSWORD=admin123
```

## Setup Steps

1. **Create `.env` file** (if not exists):
   ```bash
   cp .env.example .env
   ```

2. **Update `.env` file** with your admin credentials:
   ```env
   ADMIN_EMAIL=your-admin@email.com
   ADMIN_PASSWORD=your-secure-password
   ```

3. **Seed the database** to create the admin user:
   ```bash
   node src/scripts/seedDatabase.js
   ```

4. **Login to Admin Panel**:
   - Go to `/admin/login`
   - Use the email and password from your `.env` file
   - You'll be redirected to the dashboard on successful login

## How It Works

- The seed script reads `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`
- Creates an admin user with these credentials
- If the admin already exists, it updates the password if changed
- The login page uses the API to authenticate with these credentials
- Passport.js validates JWT tokens for protected routes

## Security Notes

- **Never commit `.env` file** to version control
- Change default admin credentials in production
- Use strong passwords
- Keep `JWT_SECRET` secure and random

