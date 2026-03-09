/**
 * Vehicle Data Generator Utility
 * Generates random vehicle data for testing purposes
 */

class VehicleDataGenerator {
  /**
   * Generate a random vehicle year between 2010 and current year
   * @returns {string} Vehicle year
   */
  static generateVehicleYear() {
    const currentYear = new Date().getFullYear();
    const minYear = 2010;
    const year = Math.floor(Math.random() * (currentYear - minYear + 1)) + minYear;
    return year.toString();
  }

  /**
   * Generate a random vehicle model name
   * @returns {string} Vehicle model
   */
  static generateVehicleModel() {
    const models = [
      'Accord', 'Civic', 'CR-V', 'Pilot', 'Odyssey', 'Fit', 'HR-V', 'Passport',
      'Camry', 'Corolla', 'RAV4', 'Highlander', 'Tacoma', 'Tundra', 'Sienna',
      'F-150', 'Mustang', 'Explorer', 'Escape', 'Edge', 'Ranger', 'Expedition',
      'Silverado', 'Malibu', 'Equinox', 'Traverse', 'Colorado', 'Tahoe',
      'Altima', 'Sentra', 'Rogue', 'Pathfinder', 'Frontier', 'Murano',
      'Model 3', 'Model Y', 'Model S', 'Model X'
    ];
    return models[Math.floor(Math.random() * models.length)];
  }

  /**
   * Generate a random vehicle VIN (17 characters)
   * @returns {string} Vehicle VIN
   */
  static generateVehicleVin() {
    const chars = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789'; // Excluding I, O, Q
    let vin = '';
    for (let i = 0; i < 17; i++) {
      vin += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return vin;
  }

  /**
   * Generate a random license plate
   * @returns {string} License plate
   */
  static generateVehicleLicensePlate() {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';

    // Format: ABC1234 (3 letters + 4 numbers)
    let plate = '';
    for (let i = 0; i < 3; i++) {
      plate += letters.charAt(Math.floor(Math.random() * letters.length));
    }
    for (let i = 0; i < 4; i++) {
      plate += numbers.charAt(Math.floor(Math.random() * numbers.length));
    }
    return plate;
  }

  /**
   * Generate a random vehicle name (exposed to customers)
   * @returns {string} Vehicle name
   */
  static generateVehicleName() {
    const adjectives = ['Red', 'Blue', 'Black', 'White', 'Silver', 'Gray', 'Green', 'Yellow'];
    const types = ['Sedan', 'SUV', 'Truck', 'Van', 'Coupe', 'Wagon', 'Crossover'];

    const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
    const type = types[Math.floor(Math.random() * types.length)];
    const number = Math.floor(Math.random() * 999) + 1;

    return `${adjective} ${type} ${number}`;
  }

  /**
   * Get a random registration state
   * @returns {string} Registration state
   */
  static getRegistrationState() {
    const states = [
      'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado',
      'Connecticut', 'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho',
      'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana',
      'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota',
      'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada',
      'New Hampshire', 'New Jersey', 'New Mexico', 'New York',
      'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon',
      'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
      'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington',
      'West Virginia', 'Wisconsin', 'Wyoming', 'Canada'
    ];
    return states[Math.floor(Math.random() * states.length)];
  }

  /**
   * Get a random vehicle make
   * @returns {string} Vehicle make
   */
  static getVehicleMake() {
    const makes = [
      'Honda', 'Toyota', 'Ford', 'Chevrolet', 'Nissan', 'Jeep', 'Ram',
      'Hyundai', 'Subaru', 'Kia', 'Mazda', 'Volkswagen', 'BMW', 'Mercedes-Benz',
      'Audi', 'Lexus', 'Acura', 'Infiniti', 'Cadillac', 'Buick', 'GMC',
      'Dodge', 'Chrysler', 'Tesla', 'Volvo', 'Porsche', 'Land Rover'
    ];
    return makes[Math.floor(Math.random() * makes.length)];
  }

  /**
   * Generate random mileage (5,000 to 155,000)
   * @returns {string} Mileage
   */
  static generateMileage() {
    const mileage = Math.floor(Math.random() * 150000) + 5000; // Between 5,000 and 155,000
    return mileage.toString();
  }

  /**
   * Generate random mileage with 1 to 5 digits (1 to 99,999).
   * @returns {string} Mileage string
   */
  static generateRandomMileage1To5Digits() {
    return String(Math.floor(1 + Math.random() * 99999));
  }

  /**
   * Get a random engine type
   * @returns {string} Engine type
   */
  static getEngineType() {
    const engines = [
      '2.0L 4-Cylinder',
      '2.4L 4-Cylinder',
      '2.5L 4-Cylinder',
      '3.0L V6',
      '3.5L V6',
      '3.6L V6',
      '4.0L V6',
      '5.0L V8',
      '5.7L V8',
      '6.2L V8',
      '2.7L EcoBoost V6',
      '3.5L EcoBoost V6',
      '1.5L Turbo',
      '2.0L Turbo'
    ];
    return engines[Math.floor(Math.random() * engines.length)];
  }

  /**
   * Get a random transmission type
   * @returns {string} Transmission type
   */
  static getTransmissionType() {
    const transmissions = ['Automatic', 'Manual', 'CVT', 'Dual-Clutch'];
    return transmissions[Math.floor(Math.random() * transmissions.length)];
  }

  /**
   * Generate complete vehicle data object
   * @returns {Object} Complete vehicle data
   */
  static generateCompleteVehicleData() {
    return {
      year: this.generateVehicleYear(),
      make: this.getVehicleMake(),
      model: this.generateVehicleModel(),
      vin: this.generateVehicleVin(),
      licensePlate: this.generateVehicleLicensePlate(),
      registrationState: this.getRegistrationState(),
      engine: this.getEngineType(),
      transmission: this.getTransmissionType(),
      mileage: this.generateMileage(),
      vehicleName: this.generateVehicleName()
    };
  }
}

module.exports = VehicleDataGenerator;
