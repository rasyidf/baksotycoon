import { FIRST_NAMES, LAST_NAMES, MASCULINE_FIRST_NAMES, FEMININE_FIRST_NAMES } from "./NAMES";

/**
 * Gender preference for name generation
 */
export enum Gender {
  ANY = "any",
  MASCULINE = "masculine",
  FEMININE = "feminine"
}

/**
 * Options for name generation
 */
export interface NameGenerationOptions {
  gender?: Gender;
  ensureUnique?: boolean;
}

/**
 * Class to generate unique random names
 * With gender-specific names, it can create different variations
 */
export class NameGenerator {
  private usedCombinations: Set<string> = new Set();
  private readonly masculineFirstNames: string[];
  private readonly feminineFirstNames: string[];
  private readonly lastNames: string[];
  
  constructor(
    masculineFirstNames = MASCULINE_FIRST_NAMES, 
    feminineFirstNames = FEMININE_FIRST_NAMES,
    lastNames = LAST_NAMES
  ) {
    this.masculineFirstNames = [...masculineFirstNames];
    this.feminineFirstNames = [...feminineFirstNames];
    this.lastNames = [...lastNames];
  }

  /**
   * Get the appropriate first names array based on gender preference
   */
  private getFirstNamesByGender(gender: Gender = Gender.ANY): string[] {
    switch (gender) {
      case Gender.MASCULINE:
        return this.masculineFirstNames;
      case Gender.FEMININE:
        return this.feminineFirstNames;
      case Gender.ANY:
      default:
        return [...this.masculineFirstNames, ...this.feminineFirstNames];
    }
  }

  /**
   * Generate a random name with optional gender preference
   * @param options Generation options
   * @returns A random name
   */
  generateName(options: NameGenerationOptions = {}): string {
    const { gender = Gender.ANY, ensureUnique = false } = options;
    const firstNames = this.getFirstNamesByGender(gender);
    
    if (ensureUnique) {
      const maxCombinationsForGender = firstNames.length * this.lastNames.length;
      
      if (this.usedCombinations.size >= maxCombinationsForGender) {
        console.warn(`All possible ${gender} name combinations have been used!`);
        return "Unknown Person"; // Fallback when all combinations are exhausted
      }
    }

    let firstName, lastName, fullName;
    
    do {
      firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
      lastName = this.lastNames[Math.floor(Math.random() * this.lastNames.length)];
      fullName = `${firstName} ${lastName}`;
    } while (ensureUnique && this.usedCombinations.has(fullName));
    
    if (ensureUnique) {
      this.usedCombinations.add(fullName);
    }
    
    return fullName;
  }

  /**
   * Generate multiple unique names with optional gender preference
   * @param count Number of names to generate
   * @param gender Gender preference for names
   * @returns Array of unique names
   */
  generateMultipleNames(count: number, gender: Gender = Gender.ANY): string[] {
    const firstNames = this.getFirstNamesByGender(gender);
    const maxPossible = firstNames.length * this.lastNames.length;
    
    if (count > maxPossible) {
      console.warn(`Requested ${count} unique ${gender} names, but only ${maxPossible} combinations are possible.`);
      count = maxPossible;
    }
    
    const names: string[] = [];
    for (let i = 0; i < count; i++) {
      names.push(this.generateName({ gender, ensureUnique: true }));
    }
    
    return names;
  }

  /**
   * Generate names with a specific gender distribution
   * @param count Total number of names to generate
   * @param femininePct Percentage (0-100) of feminine names
   * @returns Array of unique names with the specified gender distribution
   */
  generateNamesWithDistribution(count: number, femininePct: number = 50): string[] {
    femininePct = Math.min(100, Math.max(0, femininePct)); // Ensure between 0-100
    
    const feminineCount = Math.round((count * femininePct) / 100);
    const masculineCount = count - feminineCount;
    
    const feminineNames = this.generateMultipleNames(feminineCount, Gender.FEMININE);
    const masculineNames = this.generateMultipleNames(masculineCount, Gender.MASCULINE);
    
    // Shuffle the combined array to mix genders
    return [...feminineNames, ...masculineNames].sort(() => Math.random() - 0.5);
  }

  /**
   * Reset the tracker of used name combinations
   */
  reset(): void {
    this.usedCombinations.clear();
  }

  /**
   * Check how many unique combinations have been used
   */
  get usedCombinationsCount(): number {
    return this.usedCombinations.size;
  }

  /**
   * Check how many unique combinations are available in total by gender
   */
  getPossibleCombinations(gender: Gender = Gender.ANY): number {
    const firstNames = this.getFirstNamesByGender(gender);
    return firstNames.length * this.lastNames.length;
  }

  /**
   * Check how many unique combinations are available in total
   */
  get totalPossibleCombinations(): number {
    return this.getPossibleCombinations();
  }
}

// Legacy function for backward compatibility
export function generateRandomName(gender: Gender = Gender.ANY): string {
  const nameGenerator = new NameGenerator();
  return nameGenerator.generateName({ gender });
}