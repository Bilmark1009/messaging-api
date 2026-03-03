# Real-Time Messaging System

A complete real-time messaging application built with Laravel (backend) and React (frontend) using Pusher for real-time communication.

## Features

- **User Authentication**: Register, login, and logout functionality
- **Real-Time Messaging**: Instant message delivery using Laravel Broadcasting and Pusher
- **Private Conversations**: One-on-one conversations between users
- **User Management**: View all users and start conversations
- **Responsive Design**: Clean and modern UI that works on desktop and mobile

## Tech Stack

### Backend
- **Laravel 12** (latest)
- **MySQL/SQLite** database
- **Laravel Sanctum** for API authentication
- **Laravel Broadcasting** with Pusher
- **RESTful API** design

### Frontend
- **React 18** (latest)
- **Axios** for HTTP requests
- **Laravel Echo** and **Pusher.js** for real-time updates
- **CSS3** for styling

## Project Structure

```
message-api/
├── backend/                    # Laravel backend
│   ├── app/
│   │   ├── Http/Controllers/Api/
│   │   ├── Models/
│   │   ├── Events/
│   │   └── Broadcasting/
│   ├── config/
│   ├── database/migrations/
│   ├── routes/
│   └── .env
├── frontend/                   # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   └── api.js
│   └── package.json
└── README.md
```

## Installation & Setup

### Prerequisites

- PHP 8.2+
- Composer
- Node.js 16+
- npm or yarn
- Pusher account (free tier available)

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   composer install
   ```

3. **Set up environment:**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

4. **Configure database:**
   - For SQLite (default): Already configured in `.env`
   - For MySQL: Update your `.env` file:
     ```env
     DB_CONNECTION=mysql
     DB_HOST=127.0.0.1
     DB_PORT=3306
     DB_DATABASE=message_api
     DB_USERNAME=root
     DB_PASSWORD=your_password
     ```

5. **Configure Pusher:**
   - Create a free account at [Pusher](https://pusher.com)
   - Create a new app
   - Update your `.env` file with Pusher credentials:
     ```env
     PUSHER_APP_ID=your_app_id
     PUSHER_APP_KEY=your_app_key
     PUSHER_APP_SECRET=your_app_secret
     PUSHER_APP_CLUSTER=your_app_cluster
     ```

6. **Run migrations:**
   ```bash
   php artisan migrate
   ```

7. **Start the development server:**
   ```bash
   php artisan serve
   ```
   
   The backend will be available at `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Pusher:**
   - Update `src/echo.js` with your Pusher key:
     ```javascript
     key: 'your_pusher_key',
     ```

4. **Start the development server:**
   ```bash
   npm start
   ```
   
   The frontend will be available at `http://localhost:3000`

## Usage

1. **Register new users:**
   - Open the app in your browser
   - Click "Register" and create multiple user accounts

2. **Login:**
   - Use any registered user account to login

3. **Start conversations:**
   - Click "New Chat" in the sidebar
   - Select a user from the list to start a conversation

4. **Send messages:**
   - Type your message in the input field
   - Press Enter or click "Send"
   - Messages appear instantly for all participants

5. **Real-time updates:**
   - Open the app in multiple browser windows with different users
   - Send messages and see them appear in real-time

## API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - Login user
- `POST /api/logout` - Logout user (requires authentication)

### Users
- `GET /api/users` - List all users (requires authentication)

### Conversations
- `GET /api/conversations` - List user's conversations (requires authentication)
- `POST /api/conversations` - Create new conversation (requires authentication)
- `GET /api/conversations/{id}` - Get conversation details (requires authentication)

### Messages
- `GET /api/messages/{conversation}` - Get conversation messages (requires authentication)
- `POST /api/messages` - Send new message (requires authentication)

## Database Schema

### Users Table
- `id` - Primary key
- `name` - User name
- `email` - User email (unique)
- `password` - Hashed password
- `timestamps` - Created/updated timestamps

### Conversations Table
- `id` - Primary key
- `timestamps` - Created/updated timestamps

### Conversation_User Table (Pivot)
- `conversation_id` - Foreign key to conversations
- `user_id` - Foreign key to users
- `timestamps` - Created/updated timestamps

### Messages Table
- `id` - Primary key
- `conversation_id` - Foreign key to conversations
- `sender_id` - Foreign key to users
- `body` - Message content
- `read_at` - Timestamp when message was read (nullable)
- `timestamps` - Created/updated timestamps

## Real-Time Architecture

1. **Message Flow:**
   - User sends message via React frontend
   - Message is saved to Laravel database
   - Laravel fires `MessageSent` event
   - Pusher broadcasts event to private channel
   - Laravel Echo receives event in React frontend
   - UI updates with new message instantly

2. **Channel Authorization:**
   - Private channels ensure only conversation participants can receive messages
   - Laravel validates user access to conversation channels
   - Unauthorized users cannot listen to private conversations

## Deployment

### Backend Deployment (Shared Hosting)

1. **Upload files:**
   - Upload the `backend` folder to your hosting
   - Ensure `public` directory is the web root

2. **Configure environment:**
   - Update production `.env` file
   - Set `APP_ENV=production` and `APP_DEBUG=false`

3. **Database:**
   - Import database schema using provided migrations
   - Update database credentials in `.env`

4. **Dependencies:**
   - Run `composer install --optimize-autoloader --no-dev`

5. **Permissions:**
   - Set `storage` and `bootstrap/cache` directories to writable

### Frontend Deployment

1. **Build for production:**
   ```bash
   npm run build
   ```

2. **Upload:**
   - Upload the `build` folder to your web server
   - Configure your web server to serve the static files

### Environment Variables

**Backend (.env):**
```env
APP_NAME=MessageAPI
APP_ENV=production
APP_DEBUG=false
APP_URL=https://yourdomain.com

DB_CONNECTION=mysql
DB_HOST=localhost
DB_DATABASE=your_database
DB_USERNAME=your_username
DB_PASSWORD=your_password

BROADCAST_CONNECTION=pusher
PUSHER_APP_ID=your_app_id
PUSHER_APP_KEY=your_app_key
PUSHER_APP_SECRET=your_app_secret
PUSHER_APP_CLUSTER=your_app_cluster
```

**Frontend (src/echo.js):**
```javascript
const echo = new Echo({
  broadcaster: 'pusher',
  key: 'your_production_pusher_key',
  cluster: 'your_app_cluster',
  wsHost: window.location.hostname,
  wsPort: 6001,
  forceTLS: true,
  disableStats: true,
});
```

## Troubleshooting

### Common Issues

1. **CORS Errors:**
   - Ensure `config/cors.php` allows your frontend domain
   - Check that `supports_credentials` is set to `true`

2. **Real-time not working:**
   - Verify Pusher credentials are correct
   - Check browser console for WebSocket connection errors
   - Ensure user is authenticated for private channels

3. **Database connection:**
   - Verify database credentials in `.env`
   - Ensure database exists and permissions are correct
   - Run `php artisan migrate:fresh --seed` if needed

4. **Authentication issues:**
   - Clear browser cookies/localStorage
   - Verify Sanctum configuration
   - Check API token headers

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open-source and available under the [MIT License](LICENSE).

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review the API documentation
3. Create an issue in the repository

---

**Built with ❤️ using Laravel and React**
