const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const config = require('../config.json');
const User = require('../src/models/User');

async function run() {
  const uri = process.env.MONGODB_URI || `mongodb://${config.database.host}:${config.database.port}/${config.database.name}`;
  await mongoose.connect(uri);

  const exists = await User.findOne({ email: 'alpha.primary@carebridge.local' });
  if (!exists) {
    const hashed = await bcrypt.hash('AlphaPass123!', 10);
    await User.create({
      username: 'alpha_primary',
      email: 'alpha.primary@carebridge.local',
      password: hashed,
      role: 'primary_user',
      familyId: new mongoose.Types.ObjectId(),
      profile: { name: 'Alpha Primary' }
    });
  }

  console.log('DB seed complete');
  await mongoose.disconnect();
}
run().catch(async (e) => { console.error(e); await mongoose.disconnect(); process.exit(1); });
