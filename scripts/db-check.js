const mongoose = require('mongoose');
const config = require('../config.json');

async function run() {
  const uri = process.env.MONGODB_URI || `mongodb://${config.database.host}:${config.database.port}/${config.database.name}`;
  await mongoose.connect(uri);
  console.log('DB connected:', mongoose.connection.readyState === 1 ? 'yes' : 'no');
  await mongoose.disconnect();
}
run().catch(async (e) => { console.error(e.message); await mongoose.disconnect(); process.exit(1); });
