import express from "express";
import cors from "cors";
import router from "./routes";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', router);

// Health Check
app.get('/', (req, res) => {
  res.send('Welcome to EcoJute API');
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'API endpoint not found' });
});

export default app;
