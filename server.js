const express  = require('express')
const dbConnect = require('./utils/dbConnection')
require('dotenv').config()
const cors = require('cors')

const app = express()
dbConnect()

app.use(express.json())
app.use(cors())

app.use('/api/jobs', require('./routes/jobRoutes'))
app.use('/api/auth', require('./routes/userRoutes'))
app.use('/chat', require('./routes/chatRoutes'))

module.exports = app;

const port = 8000;
if (require.main === module) {
  app.listen(port, () => {
    console.log(`App is running on port : ${port}`);
  });
}