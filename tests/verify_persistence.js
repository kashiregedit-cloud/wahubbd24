const axios = require('axios');
const fs = require('fs');
const path = require('path');

async function testPersistence() {
  const sessionName = 'test_persistence_session';
  const url = 'http://localhost:3000/api/sessions';
  
  console.log(`Creating session: ${sessionName}...`);
  try {
    await axios.post(url, { name: sessionName, config: { proxy: null } });
    console.log('Session created via API.');
  } catch (error) {
    if (error.response && error.response.status === 422) {
      console.log('Session already exists, proceeding...');
    } else {
      console.error('Error creating session:', error.message);
      process.exit(1);
    }
  }

  // Check file existence
  const configPath = path.resolve(__dirname, '../.sessions/noweb', sessionName, '.waha.session.config.json');
  console.log(`Checking for config file at: ${configPath}`);
  
  if (fs.existsSync(configPath)) {
    console.log('SUCCESS: Config file exists! Persistence is working.');
    // Cleanup
    await axios.delete(`${url}/${sessionName}`);
    
    // Verify deletion
    if (!fs.existsSync(configPath)) {
      console.log('SUCCESS: Config file deleted.');
    } else {
      console.error('FAILURE: Config file still exists after deletion.');
      process.exit(1);
    }
  } else {
    console.error('FAILURE: Config file does not exist.');
    process.exit(1);
  }
}

testPersistence();
