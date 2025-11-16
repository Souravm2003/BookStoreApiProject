const axios = require('axios');
const BASE_URL = 'http://localhost:5000';
// TASK 10: Get all books using async callback function
function getAllBooksCallback(callback) {
    axios.get(`${BASE_URL}/books`)
        .then(response => {
            callback(null, response.data);
        })
        .catch(error => {
            callback(error, null);
        });
}
// TASK 11: Search by ISBN using Promises
function getBookByISBNPromise(isbn) {
    return new Promise((resolve, reject) => {
        axios.get(`${BASE_URL}/isbn/${isbn}`)
            .then(response => {
                resolve(response.data);
            })
            .catch(error => {
                reject(error);
            });
    });
}
// TASK 12: Search by Author using Async/Await
async function getBooksByAuthor(author) {
    try {
        const response = await axios.get(`${BASE_URL}/author/${author}`);
        console.log('\n--- Books by Author (Async/Await) ---');
        console.log(JSON.stringify(response.data, null, 2));
        return response.data;
    } catch (error) {
        console.error('Error fetching books by author:', error.message);
        throw error;
    }
}
// TASK 13: Search by Title using Async/Await
async function getBooksByTitle(title) {
    try {
        const response = await axios.get(`${BASE_URL}/title/${title}`);
        console.log('\n--- Books by Title (Async/Await) ---');
        console.log(JSON.stringify(response.data, null, 2));
        return response.data;
    } catch (error) {
        console.error('Error fetching books by title:', error.message);
        throw error;
    }
}
// Test all functions
async function runAllTests() {
    console.log('=== Starting Book Review API Tests ===\n');
    
    // Test TASK 10: Callback function
    console.log('--- TASK 10: Get All Books (Callback) ---');
    getAllBooksCallback((error, data) => {
        if (error) {
            console.error('Error:', error.message);
        } else {
            console.log('Success! Found', Object.keys(data).length, 'books');
            console.log(JSON.stringify(data, null, 2));
        }
    });
    
    // Wait a bit for callback to complete
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Test TASK 11: Promise-based ISBN search
    console.log('\n--- TASK 11: Get Book by ISBN (Promise) ---');
    getBookByISBNPromise('1')
        .then(book => {
            console.log('Success! Book found:');
            console.log(JSON.stringify(book, null, 2));
        })
        .catch(error => {
            console.error('Error:', error.message);
        });
    
    // Wait for promise to resolve
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Test TASK 12: Async/Await author search
    console.log('\n--- TASK 12: Get Books by Author (Async/Await) ---');
    try {
        await getBooksByAuthor('Jane Austen');
    } catch (error) {
        console.error('Failed to get books by author');
    }
    
    // Test TASK 13: Async/Await title search
    console.log('\n--- TASK 13: Get Books by Title (Async/Await) ---');
    try {
        await getBooksByTitle('Pride');
    } catch (error) {
        console.error('Failed to get books by title');
    }
    
    console.log('\n=== All Tests Completed ===');
}
// Run tests if this file is executed directly
if (require.main === module) {
    runAllTests().catch(console.error);
}
// Export functions for use in other files
module.exports = {
    getAllBooksCallback,
    getBookByISBNPromise,
    getBooksByAuthor,
    getBooksByTitle
};
