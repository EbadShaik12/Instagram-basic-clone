# Instagram Clone (MERN Stack - Express, EJS, MongoDB)

A full-stack Instagram clone utilizing Node.js, Express, MongoDB (Mongoose), EJS templating, and Multer for image uploads. It features user authentication (JWT), a feed with pagination, a user profile grid, and the ability to like, edit, and delete posts.

---

## Development Phases & Approach

If you are learning to build this application, follows these 5 distinct phases to break down the complexity:

### Phase 1: Environment Setup & Core Server
**Goal**: Get the server running and connected to the database.
*   **Approach**:
    *   Initialize the project (`npm init -y`) and install the core dependencies (`express`, `mongoose`, `dotenv`, `nodemon`).
    *   Create `server.js` and set up a basic Express application listening on a port (e.g., 3000).
    *   Set up your `view engine` to use `EJS` and configure your `public/` directory for static files (CSS, images).
    *   Create `config/db.js` using `mongoose.connect()` to connect firmly to your localized or Atlas MongoDB instance.

### Phase 2: User Models & Authentication Flow
**Goal**: Allow users to securely register, log in, and establish sessions.
*   **Approach**:
    *   **Models**: Create `models/userModel.js` with fields for `username`, `email`, and `password`.
    *   **Security**: Install `bcrypt`, `jsonwebtoken` (JWT), and `cookie-parser`.
    *   **Routes**: In `routes/authRoutes.js`, handle hashing the password on registry via `bcrypt`, generating a JWT, and sending it back as an HTTP-only cookie.
    *   **Middleware**: Create `middleware/auth.js` (`requireAuth` and `checkUser`). Use it to protect specific routes so that unauthorized users are redirected to `/login`, while making user details globally available in your EJS templates via `res.locals.user`.

### Phase 3: Post Models & Image Uploads (Multer)
**Goal**: Enable logged-in users to create visual posts with captions.
*   **Approach**:
    *   **Models**: Create `models/postModel.js` containing the `caption`, `image` path string, an array for `likes`, and a `user` reference (`mongoose.Schema.Types.ObjectId`) linking back to who posted it.
    *   **Multer Setup**: Construct `middleware/upload.js`. Configure `diskStorage` to save uploaded images inside `public/uploads/`. *Crucial tip: Use `fs.existsSync` to programmatically create the `uploads` directory if it's missing during the upload process.*
    *   **Routes**: Construct `routes/postRoutes.js` and intercept POST requests at `/create` using `upload.single('image')`. Extract the file path and save the entry to the Database.

### Phase 4: The Feed, Pagination & Dynamic Rendering
**Goal**: Display all created posts efficiently in a social feed.
*   **Approach**:
    *   **Pagination Logic**: In your `GET /feed` route, calculate the `skip` and `limit` based on the `req.query.page` variable (e.g., 4 items per page). Run `.countDocuments()` to figure out the mathematical total number of pages needed.
    *   **Data Fetching**: Use Mongoose `.populate('user')` so your post doesn't just show a massive User ID, but actively fetches the user's `username` for display.
    *   **EJS Single Page App**: Combine logic into one `views/index.ejs` file. Render it via `res.render('index', { page: 'feed' })` and conditionally map through the `posts` array.

### Phase 5: Instagram Styling, Likes & The User Profile
**Goal**: Make the app look professional and restrict destructive permissions exactly like real social apps.
*   **Approach**:
    *   **Styling**: Convert standard HTML into an Instagram-like interface in `style.css`. Utilize clean borders, `Pacifico` font for the logo, fixed-width narrow containers, and SVG heart/home outlines for the icon navbar representation.
    *   **Likes**: Append a `likes` array inside the Post model. Create a `POST /likes/:id` route checking if the sender's User ID already belongs in the post's likes array. If yes, pop it. If no, push it.
    *   **Profile Grid**: Create a dedicated Profile page route querying `Post.find({ user: loggedInUser._id })`. Show posts in a 3-column CSS `grid`.
    *   **Authorization Check**: *Only* inside this profile area (or strictly validating `post.user.toString() === req.user._id.toString()`) do you allow the user to view the **Edit** or **Delete** buttons, securing the app from rogue tampering.

---

## How to Run Locally

1. Ensure MongoDB is running locally (`mongodb://127.0.0.1:27017`).
2. Clone/download the repo and open the terminal inside the directory.
3. Install packages:
   ```bash
   npm install
   ```
4. Start the development server (uses nodemon):
   ```bash
   npm run dev
   ```
5. Navigate to `http://localhost:3000/` in your browser.
