const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session');
const app = express();
const PORT = 5000;
const SECRET_KEY = 'your_secret_key_here';
// Middleware
app.use(express.json());
app.use(session({
    secret: 'session_secret',
    resave: false,
    saveUninitialized: true
}));
// Sample book database
let books = {
    1: { isbn: "1", author: "Chinua Achebe", title: "Things Fall Apart", reviews: {} },
    2: { isbn: "2", author: "Hans Christian Andersen", title: "Fairy tales", reviews: {} },
    3: { isbn: "3", author: "Dante Alighieri", title: "The Divine Comedy", reviews: {} },
    4: { isbn: "4", author: "Jane Austen", title: "Pride and Prejudice", reviews: {} },
    5: { isbn: "5", author: "Honoré de Balzac", title: "Le Père Goriot", reviews: {} },
    6: { isbn: "6", author: "Samuel Beckett", title: "Molloy, Malone Dies", reviews: {} },
    7: { isbn: "7", author: "Giovanni Boccaccio", title: "The Decameron", reviews: {} },
    8: { isbn: "8", author: "Jorge Luis Borges", title: "Ficciones", reviews: {} },
    9: { isbn: "9", author: "Emily Brontë", title: "Wuthering Heights", reviews: {} },
    10: { isbn: "10", author: "Albert Camus", title: "The Stranger", reviews: {} }
};
// User database
let users = [];
// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) {
        return res.status(401).json({ message: "Access token required" });
    }
    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) {
            return res.status(403).json({ message: "Invalid or expired token" });
        }
        req.user = user;
        next();
    });
};
// TASK 1: Get all books
app.get('/books', (req, res) => {
    res.status(200).json(books);
});
// TASK 2: Get book by ISBN
app.get('/isbn/:isbn', (req, res) => {
    const isbn = req.params.isbn;
    const book = Object.values(books).find(b => b.isbn === isbn);
    
    if (book) {
        res.status(200).json(book);
    } else {
        res.status(404).json({ message: "Book not found" });
    }
});
// TASK 3: Get books by Author
app.get('/author/:author', (req, res) => {
    const author = req.params.author;
    const booksByAuthor = Object.values(books).filter(
        b => b.author.toLowerCase().includes(author.toLowerCase())
    );
    
    if (booksByAuthor.length > 0) {
        res.status(200).json(booksByAuthor);
    } else {
        res.status(404).json({ message: "No books found by this author" });
    }
});
// TASK 4: Get books by Title
app.get('/title/:title', (req, res) => {
    const title = req.params.title;
    const booksByTitle = Object.values(books).filter(
        b => b.title.toLowerCase().includes(title.toLowerCase())
    );
    
    if (booksByTitle.length > 0) {
        res.status(200).json(booksByTitle);
    } else {
        res.status(404).json({ message: "No books found with this title" });
    }
});
// TASK 5: Get book reviews
app.get('/review/:isbn', (req, res) => {
    const isbn = req.params.isbn;
    const book = Object.values(books).find(b => b.isbn === isbn);
    
    if (book) {
        res.status(200).json(book.reviews);
    } else {
        res.status(404).json({ message: "Book not found" });
    }
});
// TASK 6: Register new user
app.post('/register', (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
    }
    
    const userExists = users.find(u => u.username === username);
    
    if (userExists) {
        return res.status(409).json({ message: "Username already exists" });
    }
    
    users.push({ username, password });
    res.status(201).json({ message: "User registered successfully" });
});
// TASK 7: Login user
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
    }
    
    const user = users.find(u => u.username === username && u.password === password);
    
    if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
    }
    
    const token = jwt.sign({ username: user.username }, SECRET_KEY, { expiresIn: '1h' });
    
    res.status(200).json({ 
        message: "Login successful",
        token: token 
    });
});
// TASK 8: Add or Modify book review (Authenticated)
app.put('/auth/review/:isbn', authenticateToken, (req, res) => {
    const isbn = req.params.isbn;
    const { review } = req.body;
    const username = req.user.username;
    
    if (!review) {
        return res.status(400).json({ message: "Review text required" });
    }
    
    const book = Object.values(books).find(b => b.isbn === isbn);
    
    if (!book) {
        return res.status(404).json({ message: "Book not found" });
    }
    
    book.reviews[username] = review;
    
    res.status(200).json({ 
        message: "Review added/updated successfully",
        reviews: book.reviews 
    });
});
// TASK 9: Delete book review (Authenticated)
app.delete('/auth/review/:isbn', authenticateToken, (req, res) => {
    const isbn = req.params.isbn;
    const username = req.user.username;
    
    const book = Object.values(books).find(b => b.isbn === isbn);
    
    if (!book) {
        return res.status(404).json({ message: "Book not found" });
    }
    
    if (!book.reviews[username]) {
        return res.status(404).json({ message: "Review not found for this user" });
    }
    
    delete book.reviews[username];
    
    res.status(200).json({ 
        message: "Review deleted successfully",
        reviews: book.reviews 
    });
});
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
