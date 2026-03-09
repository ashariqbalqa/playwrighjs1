const { faker } = require('@faker-js/faker');

class DataGenerator {
  constructor() {
    this.data = {};
    this.generateNewData();
  }

  generateNewData() {
    // Generate 5-digit unique key instead of full timestamp
    const uniqueKey = Math.floor(10000 + Math.random() * 90000); // 5-digit number between 10000-99999
    
    // Use simple, realistic first names
    const simpleFirstNames = ['John', 'Jane', 'Mike', 'Sarah', 'David', 'Emily', 'Chris', 'Lisa', 'Tom', 'Anna'];
    const simpleLastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Wilson', 'Moore'];
    
    const firstName = simpleFirstNames[Math.floor(Math.random() * simpleFirstNames.length)];
    const lastName = simpleLastNames[Math.floor(Math.random() * simpleLastNames.length)];
    
    // Valid US zip codes that work with city auto-populate
    const validZipCodes = ['10005', '75216', '90210', '60601', '33101', '98101', '02101', '85001'];
    const randomZip = validZipCodes[Math.floor(Math.random() * validZipCodes.length)];
    
    // Generate valid US phone numbers in format: (XXX) XXX-XXXX
    const areaCode = Math.floor(Math.random() * 900) + 100;
    const prefix = Math.floor(Math.random() * 900) + 100;
    const lineNumber = Math.floor(Math.random() * 9000) + 1000;
    const mobileFormatted = `(${areaCode}) ${prefix}-${lineNumber}`;
    
    const areaCode2 = Math.floor(Math.random() * 900) + 100;
    const prefix2 = Math.floor(Math.random() * 900) + 100;
    const lineNumber2 = Math.floor(Math.random() * 9000) + 1000;
    const landlineFormatted = `(${areaCode2}) ${prefix2}-${lineNumber2}`;
    
    this.data = {
      Firstname: `${firstName}${uniqueKey}`,
      lastname: `${lastName}${uniqueKey}`,
      mobile: mobileFormatted,
      mobilelabel: 'Mobile',
      LandlineNumber: landlineFormatted,
      Landlinelabel: 'Landline',
      EmailAddress: `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${uniqueKey}@yopmail.com`,
      Emailaddresslabel: 'Email',
      displayName: `${firstName}${lastName}${uniqueKey}`,
      companyName: `Company${uniqueKey}`,
      address1: faker.location.streetAddress(),
      address2: faker.location.secondaryAddress(),
      city: faker.location.city(),
      state: faker.location.state({ abbreviated: true }),
      zipCode: randomZip,
      country: 'USA'
    };
    
    console.log('✓ Generated new random data');
    return this.data;
  }

  getValue(key) {
    return this.data[key] || '';
  }

  getData() {
    return this.data;
  }

  /**
   * Generate random VIN (Vehicle Identification Number)
   * @returns {string} 17-character VIN
   */
  static generateVIN() {
    const VIN_CHARS = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789';
    const VIN_LENGTH = 17;
    let vin = '';
    for (let i = 0; i < VIN_LENGTH; i++) {
      const index = Math.floor(Math.random() * VIN_CHARS.length);
      vin += VIN_CHARS[index];
    }
    return vin;
  }

  /**
   * Get customer data formatted for CreateCustomerFromAddButtonGlobal method
   * @param {string} customerType - 'regular' or 'fleet'
   * @returns {Object} Customer data object ready for the unified method
   */
  getCustomerDataForMethod(customerType = 'regular') {
    if (customerType === 'fleet') {
      // Extract unique key from displayName to create simple fleet name
      const uniqueKey = this.data.displayName.match(/\d{5}$/)[0];
      return {
        fleetName: `Fleet${uniqueKey}`,
        displayName: this.data.displayName,
        phonePrimary: this.data.mobile,
        phoneSecondary: this.data.LandlineNumber,
        emailPrimary: this.data.EmailAddress,
        emailSecondary: `secondary.${this.data.EmailAddress}`,
        address: this.data.address1,
        zipCode: this.data.zipCode
      };
    } else {
      return {
        firstName: this.data.Firstname,
        lastName: this.data.lastname,
        companyName: this.data.companyName,
        displayName: this.data.displayName,
        phonePrimary: this.data.mobile,
        phoneSecondary: this.data.LandlineNumber,
        emailPrimary: this.data.EmailAddress,
        emailSecondary: `secondary.${this.data.EmailAddress}`,
        address: this.data.address1,
        zipCode: this.data.zipCode
      };
    }
  }

  /**
   * Get vehicle data
   * @returns {Object} Vehicle data object
   */
  getVehicleData() {
    const timestamp = Date.now().toString().slice(-5);
    return {
      displayName: `Vehicle_${timestamp}`,
      year: faker.date.past({ years: 20 }).getFullYear().toString(),
      make: faker.vehicle.manufacturer(),
      model: faker.vehicle.model(),
      vin: DataGenerator.generateVIN(),
      licensePlate: `LP${timestamp}`
    };
  }

  static create() {
    return new DataGenerator();
  }
}

module.exports = DataGenerator;
