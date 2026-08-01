import express, { Request, Response } from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { nanoid } from 'nanoid';
import Url from './models/Url';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || '';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB Cluster'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Create Shortened URL
app.post('/api/shorten', async (req: Request, res: Response) => {
  try {
    const { originalUrl } = req.body;

    if (!originalUrl) {
      return res.status(400).json({ error: 'Original URL is required' });
    }

    try {
      new URL(originalUrl);
    } catch {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    let existing = await Url.findOne({ originalUrl });
    if (existing) {
      return res.json(existing);
    }

    const shortCode = nanoid(6);
    const newUrl = new Url({ shortCode, originalUrl });
    await newUrl.save();

    return res.status(201).json(newUrl);
  } catch (error) {
    return res.status(500).json({ error: 'Server error' });
  }
});

// Redirect Handler
app.get('/:shortCode', async (req: Request, res: Response) => {
  try {
    const { shortCode } = req.params;
    const urlEntry = await Url.findOne({ shortCode });

    if (!urlEntry) {
      return res.status(404).send('Short URL not found');
    }

    const { originalUrl } = urlEntry;
    if (typeof originalUrl !== 'string') {
      return res.status(500).send('Invalid URL stored');
    }

    // Safely increment clicks using an atomic update to avoid type issues
    await Url.updateOne({ shortCode }, { $inc: { clicks: 1 } }).exec();
    return res.redirect(originalUrl);
  } catch (error) {
    return res.status(500).send('Server Error');
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});