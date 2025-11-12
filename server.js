require('dotenv').config(); // Load environment variables from .env file

const express = require('express');
const path = require('path');
const fetch = require('node-fetch'); // For making HTTP requests

const app = express();
const PORT = process.env.PORT || 3000;

// Load ConvertKit credentials from environment variables
const CONVERTKIT_API_KEY = process.env.CONVERTKIT_API_KEY;
const CONVERTKIT_API_SECRET = process.env.CONVERTKIT_API_SECRET;
const CONVERTKIT_FORM_ID = '8763648'; // Your ConvertKit Form ID

// Middleware to parse URL-encoded bodies (as sent by HTML forms)
app.use(express.urlencoded({ extended: true }));
// Middleware to parse JSON bodies
app.use(express.json());

// Serve static files from the root directory
app.use(express.static(__dirname));

// Route to serve the landing page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Route for form submission
app.post('/signup', async (req, res) => {
    const email = req.body.email;

    if (!email) {
        return res.status(400).send('Email is required.');
    }

    if (!CONVERTKIT_API_KEY || !CONVERTKIT_API_SECRET || !CONVERTKIT_FORM_ID) {
        console.error('ConvertKit API credentials or Form ID are not set.');
        return res.status(500).send('Server configuration error. Please contact support.');
    }

    const convertKitApiUrl = `https://api.convertkit.com/v3/forms/${CONVERTKIT_FORM_ID}/subscribe`;

    try {
        const response = await fetch(convertKitApiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                api_key: CONVERTKIT_API_KEY,
                email: email,
            }),
        });

        const data = await response.json();

        if (response.ok) {
            console.log(`Successfully subscribed ${email} to ConvertKit form ${CONVERTKIT_FORM_ID}`);
            // Redirect to a thank you page or send a success message
            res.send('Thank you for signing up! Please check your email to confirm your subscription.');
        } else {
            console.error(`ConvertKit API error for ${email}:`, data);
            res.status(response.status).send(`Error subscribing: ${data.message || 'Unknown error'}`);
        }
    } catch (error) {
        console.error(`Network or ConvertKit API call failed for ${email}:`, error);
        res.status(500).send('Failed to subscribe due to a server error.');
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
