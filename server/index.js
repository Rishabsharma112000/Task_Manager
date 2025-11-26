import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import taskRoutes from './routes/taskRoutes.js';
import authRoutes from './routes/authRoutes.js';
import connectDB from './db/connection.js';
import { sequelize } from './db/connection.js';

dotenv.config();

const PORT = process.env.PORT || 3001;

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors(
    { origin: 'http://localhost:5173' }
));

app.use('/api/auth', authRoutes);
app.use('/api', taskRoutes);

app.get('/', (req, res) => {
    res.send('Task Manager Server is running');
});

const startServer = async () => {
    try {
        await connectDB();
        
        await sequelize.sync({ alter: true });
        console.log("Database synchronized successfully");
        
        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();