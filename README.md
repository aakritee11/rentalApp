# 🏠 RentNepal

RentNepal aims to bridge the gap between renters and property owners by helping them connect directly, without relying on brokers. Renters can browse room listings, view owner contact details after signing in, and send inquiries. Owners can post and manage their listings.

The app supports direct renter-owner contact, but it does not currently verify property ownership or whether a listing is posted by an owner rather than a broker.

## ✨ Features

- Browse available room listings and search by city or room type
- View listing details, prices, photos, and owner contact information after signing in
- Register and sign in as an owner or renter
- Create, edit, and delete listings from the owner dashboard
- Send inquiries directly to listing owners
- Upload listing photos to Cloudinary
- Use the in-app assistant to ask about the platform and listings

## 🛠️ Tech Stack

- **Frontend:** React, Vite, React Router, Axios, Material UI
- **Backend:** Node.js, Express, MongoDB with Mongoose
- **Services:** Cloudinary for listing images; Google Gemini for the help chat

## 📁 Project Structure

```text
.
├── Backend/
│   ├── config/          # Cloudinary configuration
│   ├── controllers/     # Authentication, listing, and inquiry logic
│   ├── middlewares/     # JWT authorization and image upload handling
│   ├── models/          # User, room, and inquiry schemas
│   ├── routes/          # Express API routes
│   ├── app.js           # API server entry point
│   └── package.json
│
└── Frontend/
    ├── public/
    ├── src/
    │   ├── api/
    │   ├── components/
    │   ├── context/
    │   ├── pages/
    │   ├── services/
    │   └── styles/
    └── package.json
```

## 📋 Requirements

- Node.js and npm (use a version supported by Vite 8)
- MongoDB connection string
- Cloudinary credentials for listing photo uploads
- Google Gemini API key for the help chat

## 🔐 Environment Variables

Create a `Backend/.env` file:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
GEMINI_API_KEY=your_google_gemini_api_key
```

The frontend uses `http://localhost:5000` in development. Its production API URL is configured in `Frontend/src/environment.js`.

## ⚙️ Run Locally

In one terminal, start the backend:

```bash
cd Backend
npm install
npm run dev
```

The backend uses port `5000` by default and needs to connect to MongoDB before it starts.

In a second terminal, start the frontend:

```bash
cd Frontend
npm install
npm run dev
```

Vite prints the local frontend URL in the terminal, usually `http://localhost:5173`.

## 📜 Available Scripts

### Backend

| Command | Description |
| --- | --- |
| `npm run dev` | Start the API with nodemon |
| `npm start` | Start the API with Node.js |

### Frontend

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the frontend for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## 🔗 API Routes

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register an account |
| `POST` | `/api/auth/login` | Sign in and receive a JWT |
| `GET` | `/api/rooms` | List available rooms; supports `city`, `type`, `minPrice`, and `maxPrice` filters |
| `GET` | `/api/rooms/:id` | Get a room listing |
| `POST` | `/api/rooms` | Create a listing (owner account required) |
| `PUT` | `/api/rooms/:id` | Update an owned listing (owner account required) |
| `DELETE` | `/api/rooms/:id` | Delete an owned listing (owner account required) |
| `POST` | `/api/inquiries` | Send an inquiry about a listing (sign-in required) |
| `GET` | `/api/inquiries/:roomId` | View listing inquiries (owner account required) |
| `PUT` | `/api/inquiries/:inquiryId` | Update an inquiry status (owner account required) |
| `POST` | `/api/upload` | Upload a listing photo (sign-in required) |
| `POST` | `/api/chat` | Send a message to the Gemini help assistant |

Protected endpoints expect this header:

```text
Authorization: Bearer <token>
```

## 📸 Screenshots

### Home Page

![Home Page](./screenshots/HomePage.png)

### Auth Page

![Auth Page](./screenshots/authPage.png)

### Listing Card

![Room Card](./screenshots/RoomCard.png)

## 🚀 Live Demo

[View Live Demo](https://rentalapp-frontend.onrender.com)

## 📝 Notes

- Account roles are `owner` and `customer` (renter).
- Room types are `single`, `shared`, `apartment`, and `studio`.
- Listing photos are stored in the Cloudinary `rental-listings` folder. JPG, PNG, and WebP files up to 5 MB are accepted.
- The backend does not currently define an automated test suite.

## 🔮 Future Improvements

- Verify property ownership so renters can distinguish owners from brokers.
- Add listing review and reporting features to help identify misleading or broker-posted listings.
- Make it easier for renters and owners to communicate and coordinate visits directly.
