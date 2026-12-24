const express = require('express');
const axios = require('axios');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();

const CLIENT_ID = process.env.JDOODLE_CLIENT_ID; // set in your shell, never commit it
const CLIENT_SECRET = process.env.JDOODLE_CLIENT_SECRET;

app.use(bodyParser.json());
app.use(cors());

app.post('/execute', async (req, res) => {
  const { script, language, versionIndex } = req.body;

  try {
    const response = await axios.post('https://api.jdoodle.com/v1/execute', {
      script: script,
      language: language,
      versionIndex: versionIndex,
      clientId: CLIENT_ID,
      clientSecret: CLIENT_SECRET,
    }, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
      console.log(response.data)
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching data from JDoodle API' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
