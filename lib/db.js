import mongoose from "mongoose";

const MONGODB_URL = process.env.MONGODB_URL;
let isConnected = false;
const dbConnect = async () => {
    if (isConnected) {
        console.log('monogoDb is already connected');
        return
    }
    try {
        const db = await mongoose.connect(MONGODB_URL);
        isConnected = db.connections[0].readyState === 1;
        console.log("DataBase is connected Succesfully")
    } catch (error) {
        console.log('Failed to connect to Mongodb',error)
    }
}


export default dbConnect