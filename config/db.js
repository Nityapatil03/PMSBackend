    const mongoose = require("mongoose")


    const connectDB = async () => {
        try {
            const uri = process.env.MONGO_URI || process.env.Mongo_URI || "mongodb://127.0.0.1:27017/patient_management";
            const conn = await mongoose.connect(uri);
            console.log(`MongoDB connected: ${conn.connection.host}`);
        } catch (error) {
            console.error(`MongoDb connection error: ${error.message}`);
            process.exit(1);
        }
    };

    module.exports = connectDB
