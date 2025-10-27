import { 
  INDONESIAN_NAMES, 
  Region, 
  Generation, 
  NamePattern 
} from "./INDONESIAN_NAMES";

/**
 * Options for Indonesian name generation
 */
export interface IndonesianNameOptions {
  gender?: "masculine" | "feminine" | "any";
  region?: Region;
  generation?: Generation;
  ensureUnique?: boolean;
}

/**
 * A comprehensive Indonesian name generator
 * Supports regional, generational, and cultural variations of Indonesian names
 */
export class IndonesianNameGenerator {
  private readonly usedCombinations: Set<string> = new Set();
  private readonly regions: Region[];

  constructor() {
    this.regions = Object.values(Region);
  }

  /**
   * Generate a random Indonesian name based on options
   * @param options Name generation options
   */
  generateName(options: IndonesianNameOptions = {}): string {
    const {
      gender = "any",
      region = Region.GENERAL,
      generation = Generation.ANY,
      ensureUnique = false
    } = options;

    let fullName: string;
    
    do {
      fullName = this.createName(gender, region, generation);
    } while (ensureUnique && this.usedCombinations.has(fullName));

    if (ensureUnique) {
      this.usedCombinations.add(fullName);
    }

    return fullName;
  }

  /**
   * Creates a name based on the given parameters
   */
  private createName(
    gender: "masculine" | "feminine" | "any", 
    region: Region, 
    generation: Generation
  ): string {
    const regionData = INDONESIAN_NAMES[region];
    
    // Default to general region if the specific region wasn't found
    if (!regionData) {
      return this.createName(gender, Region.GENERAL, generation);
    }

    // Select gender
    const actualGender = gender === "any" 
      ? Math.random() > 0.5 ? "masculine" : "feminine"
      : gender;
    
    // Get first names list based on gender and generation
    const firstNamesForGender = actualGender === "masculine" 
      ? regionData.masculineFirstNames 
      : regionData.feminineFirstNames;

    // Get name pattern for the region
    const pattern = this.selectNamePattern(regionData.patterns || [], generation);
    
    // Get a random first name appropriate for the generation
    const firstName = this.getRandomName(firstNamesForGender, generation);
    
    // Replace placeholders in the pattern
    return this.applyPattern(pattern, {
      firstName,
      masculineFirstName: actualGender === "masculine" ? firstName : this.getRandomName(regionData.masculineFirstNames, generation),
      feminineFirstName: actualGender === "feminine" ? firstName : this.getRandomName(regionData.feminineFirstNames, generation),
      familyName: regionData.familyNames ? this.getRandomItem(regionData.familyNames) : "",
      marga: regionData.marga ? this.getRandomItem(regionData.marga) : "",
      prefix: regionData.prefixes ? this.getRandomItem(regionData.prefixes) : ""
    });
  }

  /**
   * Generate multiple names with distribution of regions and generations
   * @param count Number of names to generate
   * @param options Configuration options 
   */
  generateMultipleNames(
    count: number, 
    options: {
      genderRatio?: number; // 0-100, percentage of feminine names
      regionDistribution?: Record<Partial<Region>, number>; // Region weights
      generationDistribution?: Record<Generation, number>; // Generation weights
      ensureUnique?: boolean;
    } = {}
  ): string[] {
    const {
      genderRatio = 50, // Default 50% feminine
      regionDistribution,
      generationDistribution,
      ensureUnique = true
    } = options;

    const names: string[] = [];

    for (let i = 0; i < count; i++) {
      const gender = Math.random() * 100 < genderRatio ? "feminine" : "masculine";
      const region = this.getWeightedRandom(regionDistribution || this.getDefaultRegionDistribution());
      const generation = this.getWeightedRandom(generationDistribution || this.getDefaultGenerationDistribution());
      
      names.push(this.generateName({ gender, region, generation, ensureUnique }));
    }

    return names;
  }

  /**
   * Generate name tuned to a specific time period/setting
   * @param setting The time period or setting
   */
  generateNameForSetting(setting: "modern" | "traditional" | "mixed" = "mixed"): string {
    let options: IndonesianNameOptions = { ensureUnique: true };

    switch (setting) {
      case "modern":
        options.generation = Math.random() > 0.5 ? Generation.GEN_Z : Generation.GEN_ALPHA;
        break;
      case "traditional":
        options.generation = Math.random() > 0.5 ? Generation.BABY_BOOMER : Generation.GEN_X;
        break;
      case "mixed":
      default:
        // Use all generations
        break;
    }

    return this.generateName(options);
  }

  /**
   * Reset the tracker of used name combinations
   */
  reset(): void {
    this.usedCombinations.clear();
  }

  /**
   * Select an appropriate naming pattern based on generation
   */
  private selectNamePattern(patterns: NamePattern[], generation: Generation): string {
    if (patterns.length === 0) {
      return "{firstName}"; // Default pattern
    }

    // Filter patterns by generation if specified
    const applicablePatterns = patterns.filter(p => 
      !p.generations || 
      p.generations.includes(generation) || 
      generation === Generation.ANY
    );

    if (applicablePatterns.length === 0) {
      return patterns[0].pattern; // Fallback to first pattern
    }

    // Weighted random selection based on probability
    const totalWeight = applicablePatterns.reduce((sum, p) => sum + p.probability, 0);
    let random = Math.random() * totalWeight;

    for (const pattern of applicablePatterns) {
      random -= pattern.probability;
      if (random <= 0) {
        return pattern.pattern;
      }
    }

    return applicablePatterns[0].pattern; // Fallback
  }

  /**
   * Apply a name pattern by replacing placeholders
   */
  private applyPattern(pattern: string, values: Record<string, string>): string {
    let result = pattern;

    // Replace all placeholders in the pattern
    for (const [key, value] of Object.entries(values)) {
      result = result.replace(new RegExp(`{${key}}`, "g"), value);
    }

    return result;
  }

  /**
   * Get a random name from the appropriate generation
   */
  private getRandomName(
    namesByGeneration: Record<Generation, string[]>, 
    preferredGeneration: Generation
  ): string {
    // First try the preferred generation
    if (preferredGeneration !== Generation.ANY && namesByGeneration[preferredGeneration]?.length > 0) {
      return this.getRandomItem(namesByGeneration[preferredGeneration]);
    }

    // Fall back to ANY generation
    if (namesByGeneration[Generation.ANY]?.length > 0) {
      return this.getRandomItem(namesByGeneration[Generation.ANY]);
    }

    // If all else fails, use any available generation
    const allNames = Object.values(namesByGeneration).flat();
    return allNames.length > 0 ? this.getRandomItem(allNames) : "Unknown";
  }

  /**
   * Get a random item from an array
   */
  private getRandomItem<T>(array: T[]): T {
    if (!array || array.length === 0) {
      throw new Error("Cannot select from an empty array");
    }
    return array[Math.floor(Math.random() * array.length)];
  }

  /**
   * Get a random key based on weights
   */
  private getWeightedRandom<T extends string>(weights: Record<T, number>): T {
    const entries = Object.entries(weights) as [T, number][];
    const totalWeight = entries.reduce((sum, [_, weight]) => sum + weight, 0);
    
    let random = Math.random() * totalWeight;
    for (const [key, weight] of entries) {
      random -= weight;
      if (random <= 0) {
        return key;
      }
    }

    return entries[0][0]; // Fallback to first
  }

  /**
   * Default region distribution with a bias toward Java, Sunda, and General
   */
  private getDefaultRegionDistribution(): Record<Region, number> {
    return {
      [Region.GENERAL]: 20,
      [Region.JAVA]: 35,
      [Region.SUNDA]: 15,
      [Region.BATAK]: 8,
      [Region.MINANG]: 5,
      [Region.BALI]: 5,
      [Region.MAKASSAR]: 3,
      [Region.BUGIS]: 3,
      [Region.ACEH]: 2,
      [Region.AMBON]: 2,
      [Region.PAPUA]: 2
    };
  }

  /**
   * Default generation distribution, weighted toward younger generations
   */
  private getDefaultGenerationDistribution(): Record<Generation, number> {
    return {
      [Generation.BABY_BOOMER]: 5,
      [Generation.GEN_X]: 15,
      [Generation.MILLENNIAL]: 30,
      [Generation.GEN_Z]: 35,
      [Generation.GEN_ALPHA]: 10,
      [Generation.ANY]: 5
    };
  }
}