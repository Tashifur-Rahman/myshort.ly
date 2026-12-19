const express = require('express');
const { nanoid } = require('nanoid');
const db = require('./db/db');
const path = require('path');
const dotenv = require('dotenv');
dotenv.config();

const PORT = process.env.PORT || 3000;
const app = express();

// Vercel runs behind a proxy. This makes req.protocol say "https" on the live site.
app.set('trust proxy', 1);

app.use(express.json());

// Used when you run the project on your own computer.
// On Vercel, the files inside /public are served automatically.
app.use(express.static(path.join(__dirname, 'public')));

app.post('/shorten', async (req, res) => {
    try {
        const { url } = req.body || {};

        // Only accept real http / https links
        let parsed = null;
        try {
            parsed = new URL(url);
        } catch (e) {
            parsed = null;
        }
        if (!parsed || !['http:', 'https:'].includes(parsed.protocol)) {
            return res.status(400).json({ error: 'Please enter a valid http or https URL' });
        }

        const short_id = nanoid(6);
        await db.query(
            'INSERT INTO urls (original_url, short_id) VALUES (?,?)', [url, short_id]
        );

        // Builds the link from the address the visitor used
        // (http://localhost:3000 locally, https://your-app.vercel.app online)
        const shortUrl = `${req.protocol}://${req.get('host')}/${short_id}`;
        return res.json({ shortUrl });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Server error. Please try again.' });
    }
});

app.get('/:shortid', async (req, res) => {
    try {
        const { shortid } = req.params;
        const [rows] = await db.query(
            'SELECT * FROM urls WHERE short_id=?', [shortid]
        );
        if (rows.length === 0) {
            return res.status(404).send('Not Found');
        }
        res.redirect(rows[0].original_url);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});

// "npm start" on your computer: start the server.
// On Vercel: the app is imported (exported below), so we do not call listen().
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server is running at http://localhost:${PORT}`);
    });
}

module.exports = app;
