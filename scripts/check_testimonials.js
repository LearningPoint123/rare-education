const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '..', '.env.local');
let uri = '';
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split('\n')) {
    if (line.trim().startsWith('MONGODB_URI=')) {
      uri = line.trim().slice('MONGODB_URI='.length).replace(/^["']|["']$/g, '');
    }
  }
}

async function run() {
  if (!uri) {
    console.error('No MONGODB_URI found');
    process.exit(1);
  }
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  const sec = await db.collection('homesections').findOne({ sectionKey: 'student_testimonials' });
  console.log('Found section:', sec ? sec.sectionTitle : 'NOT FOUND');
  console.log('Item count:', sec ? sec.items.length : 0);
  if (sec) {
    sec.items.forEach((item, idx) => {
      console.log(`[${idx}] ${item.name} | ${item.title} | ${item.testimonialType} | ${item.videoUrl}`);
    });
  }
  await mongoose.disconnect();
}

run().catch(console.error);
