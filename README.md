<<<<<<< HEAD
# HR Leave Tracker 🏢

A modern, full-stack leave management system built with React and Node.js. This application allows employees to request leaves and HR/Admin users to manage and approve/reject leave requests.

## ✨ Features

### For Employees
- 📝 Submit leave requests with different types (Annual, Sick, Personal, Casual, Unpaid)
- 📊 View personal leave history and status
- ✏️ Cancel pending leave requests
- 📱 Responsive design for mobile and desktop

### For HR/Admin
- 👥 View all employee leave requests
- ✅ Approve or reject leave requests
- 🗑️ Delete leave requests
- 📈 Dashboard with leave statistics
- 👤 User management capabilities

### General Features
- 🔐 Secure authentication with JWT
- 🎨 Modern, intuitive UI with smooth animations
- 📱 Fully responsive design
- 🔔 Real-time notifications
- 🎯 Role-based access control
- 📊 Leave statistics and filtering

## 🛠️ Tech Stack

### Frontend
- **React 19** - UI library
- **React Router** - Navigation
- **Axios** - HTTP client
- **CSS3** - Styling with modern features
- **Context API** - State management

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally or MongoDB Atlas)
- npm or yarn

### Option 1: Use the Startup Script (Recommended)
```bash
# Clone the repository
git clone <your-repo-url>
cd leave-tracker

# Run the startup script (installs dependencies and starts both servers)
./start.sh
```

### Option 2: Manual Setup

1. **Clone and setup the project**
```bash
git clone <your-repo-url>
cd leave-tracker
```

2. **Setup Backend**
```bash
cd backend
npm install
```

3. **Setup Frontend**
```bash
cd ../frontend
npm install
```

4. **Environment Configuration**
Create a `.env` file in the backend directory:
```env
MONGODB_URI=mongodb://localhost:27017/leave-tracker
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=5000
NODE_ENV=development
```

5. **Start the servers**

Backend (Terminal 1):
```bash
cd backend
npm run dev
```

Frontend (Terminal 2):
```bash
cd frontend
npm start
```

## 📱 Application URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 👤 User Roles

### Employee
- Can create, view, and cancel their own leave requests
- Cannot approve/reject requests
- Limited to personal leave data

### HR/Admin
- Can view all leave requests
- Can approve/reject leave requests
- Can delete any leave request
- Access to all user data and statistics

## 🔧 API Endpoints

### Authentication
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - User login
- `GET /api/users/me` - Get current user profile

### Leave Management
- `POST /api/leaves` - Create leave request
- `GET /api/leaves` - Get leaves (filtered by role)
- `PUT /api/leaves/:id` - Update leave status (HR/Admin only)
- `DELETE /api/leaves/:id` - Delete leave request

## 🎨 UI/UX Features

- **Modern Design**: Clean, professional interface with gradient backgrounds
- **Responsive Layout**: Works seamlessly on desktop, tablet, and mobile
- **Interactive Elements**: Hover effects, smooth transitions, and animations
- **Accessibility**: Proper focus states and keyboard navigation
- **Visual Feedback**: Loading states, success/error notifications
- **Intuitive Navigation**: Clear user flows and logical information architecture

## 📊 Leave Types

- **Annual Leave**: Yearly vacation days
- **Sick Leave**: Medical leave
- **Personal Leave**: Personal time off
- **Casual Leave**: Short-term casual leave
- **Unpaid Leave**: Leave without pay

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Protected API routes
- Input validation and sanitization

## 🚀 Deployment

### Backend Deployment
1. Set up MongoDB Atlas or your preferred MongoDB hosting
2. Update environment variables for production
3. Deploy to platforms like Heroku, Railway, or DigitalOcean

### Frontend Deployment
1. Build the production version: `npm run build`
2. Deploy to platforms like Netlify, Vercel, or AWS S3

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running locally
   - Check the connection string in `.env`

2. **Port Already in Use**
   - Kill processes using ports 3000 or 5000
   - Or change ports in the configuration

3. **CORS Issues**
   - Ensure backend CORS is configured for frontend URL
   - Check if both servers are running

4. **Authentication Issues**
   - Clear browser localStorage
   - Check JWT_SECRET in environment variables

## 📞 Support

If you encounter any issues or have questions, please:
1. Check the troubleshooting section
2. Search existing issues
3. Create a new issue with detailed information

---

Made with ❤️ for efficient leave management
=======
# HR-Leave-Tracking
>>>>>>> 4f1cc7af4852dcd3b0fa9ac4cc1e920b766e39e9
