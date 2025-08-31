import mongoose from 'mongoose';

export const connectDB = async () => {
  const uri = "mongodb+srv://raqshan:rraqshan007@cluster0.cmejjj4.mongodb.net/nelo_social?retryWrites=true&w=majority";
  if (!uri) throw new Error('MONGO_URI is not set');
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log('MongoDB connected');
};
ac