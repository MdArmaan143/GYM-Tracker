require('dotenv').config();

const app = require('./app');
const { connectToDatabase } = require('./startup/database');

const PORT = process.env.PORT || 5000;

async function start() {
  await connectToDatabase();
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Server running on port ${PORT}`);
  });
}

start();


