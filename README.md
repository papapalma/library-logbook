# Library Management System

A modern library management system built with Node.js, Express, and MySQL using the XianFire Framework.

## Features

- Student and librarian authentication
- Book locker management
- Activity logging and tracking
- Responsive web interface
- Admin dashboard with analytics
- Student dashboard for locker assignments

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MySQL with Sequelize ORM
- **Frontend**: Handlebars (HBS) templating, TailwindCSS
- **Authentication**: Session-based with bcrypt password hashing
- **Framework**: XianFire Framework

## Prerequisites

- Node.js (v14.0 or higher)
- MySQL (v5.7 or higher)
- npm or yarn package manager

## Installation

### Local Development

1. Clone the repository:
```bash
git clone <repository-url>
cd library
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
```
Edit `.env` file with your local database credentials.

4. Run database migration:
```bash
npm run migrate
```

5. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Production Deployment (OrangeHost)

For detailed OrangeHost deployment instructions, see [ORANGEHOST_DEPLOYMENT.md](./ORANGEHOST_DEPLOYMENT.md)

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `NODE_ENV` | Environment mode | development |
| `DB_HOST` | Database host | localhost |
| `DB_NAME` | Database name | library_logbook |
| `DB_USER` | Database username | root |
| `DB_PASSWORD` | Database password | (empty) |
| `DB_PORT` | Database port | 3306 |
| `SESSION_SECRET` | Session encryption key | (required) |
| `ADMIN_EMAIL` | Default admin email | admin@library.com |
| `ADMIN_PASSWORD` | Default admin password | admin123 |

## Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run migrate` - Run database migrations
- `npm run create:model` - Create new model
- `npm run create:controller` - Create new controller

## Default Credentials

After running migration, default librarian account:
- **Email**: admin@library.com (or value from `ADMIN_EMAIL`)
- **Password**: admin123 (or value from `ADMIN_PASSWORD`)

**⚠️ Important**: Change default credentials in production!

## Project Structure

```
library/
├── controllers/          # Route controllers
├── models/              # Database models
├── routes/              # Express routes
├── views/               # Handlebars templates
├── public/              # Static assets
├── .env                 # Environment variables
├── index.js             # Main application file
├── server.cjs           # Production server entry point
├── migrate.js           # Database migration script
└── package.json         # Dependencies and scripts
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- Check the documentation
- Review the deployment guide
- Contact the development team

## Security

- Never commit `.env` files to version control
- Use strong passwords and session secrets
- Keep dependencies updated
- Enable HTTPS in production
- Regular security audits with `npm audit`