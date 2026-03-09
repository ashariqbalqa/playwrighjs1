const fs = require('fs');
const path = require('path');

class JSONHelper {
  constructor(fileName = 'global_properties.json') {
    // store JSON file in test-data directory
    const testDataDir = path.join(__dirname, '..', 'test-data');
    
    // create test-data directory if it doesn't exist
    if (!fs.existsSync(testDataDir)) {
      fs.mkdirSync(testDataDir, { recursive: true });
    }
    
    this.filePath = path.join(testDataDir, fileName);

    // create file if it doesn't exist
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify({}, null, 2));
    }
  }

  write(key, value) {
    console.log('Writing key:', key, 'to', this.filePath); // debug
    const data = JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
    data[key] = value;
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
  }

  read(key) {
    const data = JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
    return data[key];
  }

  readAll() {
    return JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
  }

  clear() {
    fs.writeFileSync(this.filePath, JSON.stringify({}, null, 2));
  }

  /**
   * Load scenario data from a JSON file
   * @param {string} scenarioFilePath - Path to the scenario JSON file relative to test-data directory
   * @param {string} jsonKey - The jsonKey to filter scenarios by
   * @returns {object} The matching scenario object
   */
  static loadScenario(scenarioFilePath, jsonKey) {
    const fullPath = path.join(__dirname, '..', 'test-data', scenarioFilePath);
    
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Scenario file not found: ${fullPath}`);
    }

    const data = JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
    
    if (!data.scenarios || !Array.isArray(data.scenarios)) {
      throw new Error(`Invalid scenario file format: ${fullPath}`);
    }

    const scenario = data.scenarios.find(s => s.jsonKey === jsonKey);
    
    if (!scenario) {
      throw new Error(`Scenario with jsonKey "${jsonKey}" not found in ${fullPath}`);
    }

    return scenario;
  }

  /**
   * Load all scenarios from a JSON file
   * @param {string} scenarioFilePath - Path to the scenario JSON file relative to test-data directory
   * @returns {array} Array of all scenarios
   */
  static loadAllScenarios(scenarioFilePath) {
    const fullPath = path.join(__dirname, '..', 'test-data', scenarioFilePath);
    
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Scenario file not found: ${fullPath}`);
    }

    const data = JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
    
    if (!data.scenarios || !Array.isArray(data.scenarios)) {
      throw new Error(`Invalid scenario file format: ${fullPath}`);
    }

    return data.scenarios;
  }
}

module.exports = JSONHelper;
