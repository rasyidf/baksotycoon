import { IndonesianNameGenerator, Region, Generation } from './index';

/**
 * This file demonstrates how to use the comprehensive Indonesian name generator
 * in the Bakso Tycoon game.
 */

// Example usage of the Indonesian Name Generator
export function demonstrateIndonesianNameGenerator() {
  console.log("=== Indonesian Name Generator Demo ===");
  const nameGen = new IndonesianNameGenerator();

  // 1. Basic name generation
  console.log("\n1. Basic name generation:");
  console.log("Random name:", nameGen.generateName());
  console.log("Masculine name:", nameGen.generateName({ gender: "masculine" }));
  console.log("Feminine name:", nameGen.generateName({ gender: "feminine" }));

  // 2. Regional name generation
  console.log("\n2. Regional name generation:");
  console.log("Batak name:", nameGen.generateName({ region: Region.BATAK }));
  console.log("Javanese name:", nameGen.generateName({ region: Region.JAVA }));
  console.log("Balinese name:", nameGen.generateName({ region: Region.BALI }));
  console.log("Papuan name:", nameGen.generateName({ region: Region.PAPUA }));

  // 3. Generational name trends
  console.log("\n3. Generational name trends:");
  console.log("Baby Boomer:", nameGen.generateName({ generation: Generation.BABY_BOOMER }));
  console.log("Gen X:", nameGen.generateName({ generation: Generation.GEN_X }));
  console.log("Millennial:", nameGen.generateName({ generation: Generation.MILLENNIAL }));
  console.log("Gen Z:", nameGen.generateName({ generation: Generation.GEN_Z }));
  console.log("Gen Alpha:", nameGen.generateName({ generation: Generation.GEN_ALPHA }));

  // 4. Combined preferences (region + generation + gender)
  console.log("\n4. Combined preferences:");
  console.log(
    "Modern Balinese woman:", 
    nameGen.generateName({ 
      region: Region.BALI, 
      generation: Generation.GEN_Z, 
      gender: "feminine" 
    })
  );
  console.log(
    "Traditional Acehnese man:", 
    nameGen.generateName({ 
      region: Region.ACEH,
      generation: Generation.BABY_BOOMER,
      gender: "masculine"
    })
  );

  // 5. Generate multiple names
  console.log("\n5. Multiple names with distribution:");
  const customers = nameGen.generateMultipleNames(5, {
    genderRatio: 40, // 40% feminine
    regionDistribution: {
      // Focus on Java and Sunda for a specific city setting
      [Region.JAVA]: 50,
      [Region.SUNDA]: 30,
      [Region.GENERAL]: 10,
      [Region.MINANG]: 5,
      [Region.BATAK]: 5,
      [Region.ACEH]: 0,
      [Region.BALI]: 0,
      [Region.MAKASSAR]: 0,
      [Region.BUGIS]: 0,
      [Region.AMBON]: 0,
      [Region.PAPUA]: 0
    }
  });
  customers.forEach((name, i) => console.log(`Customer ${i+1}: ${name}`));

  // 6. Generate names for a specific setting/time period
  console.log("\n6. Names by setting:");
  console.log("Traditional setting:", nameGen.generateNameForSetting("traditional"));
  console.log("Modern setting:", nameGen.generateNameForSetting("modern"));
  console.log("Mixed setting:", nameGen.generateNameForSetting("mixed"));
}

// Usage in game:
// import { demonstrateIndonesianNameGenerator } from './NameGeneratorDemo';
// demonstrateIndonesianNameGenerator();