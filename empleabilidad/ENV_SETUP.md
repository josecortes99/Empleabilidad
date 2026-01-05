# Environment Variables Configuration

Copy this file to `.env` in the root directory and set the appropriate values:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=yourpassword
DB_NAME=empleabilidad

# JWT Configuration
JWT_SECRET=yourSecretKeyHere
JWT_REFRESH_SECRET=yourRefreshSecretHere

# API Key for endpoint protection
API_KEY=your-api-key-here
```

## Initial Setup

1. Create your `.env` file with the configuration above
2. Install dependencies: `npm install`
3. Start PostgreSQL database
4. Run the seeder to create Admin and Gestor users:
   ```bash
   npm run seed
   ```

## Default Users Created by Seeder

- **Admin**
  - Email: `admin@empleabilidad.com`
  - Password: `Admin123!`
  - Role: `administrador`

- **Gestor**
  - Email: `gestor@empleabilidad.com`
  - Password: `Gestor123!`
  - Role: `gestor`

## Running the Application

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

## Testing

```bash
# Run all tests
npm run test

# Run tests with coverage
npm run test:cov
```

## API Documentation

Once the application is running, Swagger documentation is available at:
```
http://localhost:3000/api/docs
```
