const mongoose = require('mongoose');
const config = require('../config.json');

async function run() {
  const uri = process.env.MONGODB_URI || `mongodb://${config.database.host}:${config.database.port}/${config.database.name}`;
  await mongoose.connect(uri);
  await mongoose.connection.db.dropDatabase();
  console.log('DB reset complete');
  await mongoose.disconnect();
}
run().catch(async (e) => { console.error(e); await mongoose.disconnect(); process.exit(1); });
