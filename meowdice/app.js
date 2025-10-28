const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3737;

// Middleware
app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Generate QR code endpoint
app.post('/generate-qr', (req, res) => {
    try {
        const text = req.body.text || req.query.text;
        
        if (!text || text.trim() === '') {
            return res.status(400).json({ error: 'Text input is required' });
        }

        // Generate QR code
        const qr_png = qr.imageSync(text, { type: 'png' });
        
        // Convert to base64 for instant display
        const base64Image = qr_png.toString('base64');
        
        res.json({
            success: true,
            qrCode: `data:image/png;base64,${base64Image}`,
            text: text
        });
        
    } catch (error) {
        console.error('Error generating QR code:', error);
        res.status(500).json({ error: 'Failed to generate QR code' });
    }
});

// Alternative endpoint for direct image access
app.get('/qr', (req, res) => {
    const text = req.query.text;
    
    if (!text) {
        return res.status(400).send('Text parameter is required');
    }

    try {
        const qr_svg = qr.image(text, { type: 'png' });
        res.type('png');
        qr_svg.pipe(res);
    } catch (error) {
        res.status(500).send('Error generating QR code');
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});