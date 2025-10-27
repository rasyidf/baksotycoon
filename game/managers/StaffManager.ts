import { EventEmitter } from "../events/EventEmitter"
import type { GameEvents } from "../events/GameEvents"
import type { GameState, Employee, StaffRole } from "../types"
import { IndonesianNameGenerator } from "../generators/IndonesianNameGenerator"

/**
 * Manages all aspects of staff/employees in the game
 */
export default class StaffManager {
  private eventBus: EventEmitter<GameEvents> | null = null
  private nameGenerator: IndonesianNameGenerator

  constructor() {
    this.nameGenerator = new IndonesianNameGenerator()
  }

  /**
   * Connect the StaffManager to the event bus
   */
  setEventBus(eventBus: EventEmitter<GameEvents>): void {
    this.eventBus = eventBus
  }

  /**
   * Initialize staff-related state for a new game or when loading a saved game
   */
  initializeStaffState(state: GameState): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Initialize staff if they don't exist
    if (!newState.staff) {
      newState.staff = {
        employees: {},
        applicants: []
      }
    }

    // Initialize staff expenses if they don't exist
    if (!newState.dailyStats.staffExpenses) {
      newState.dailyStats.staffExpenses = 0
    }
    
    return newState
  }
  
  /**
   * Generate a pool of job applicants for the player to hire from
   * @param state Current game state
   * @param count Number of applicants to generate
   * @param role Optional specific role to generate applicants for
   */
  generateApplicants(state: GameState, count: number, role?: StaffRole): GameState {
    // Create deep copy of state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Clear existing applicants
    newState.staff.applicants = []
    
    // Generate new applicants
    for (let i = 0; i < count; i++) {
      const employee = this.generateEmployee(role)
      newState.staff.applicants.push(employee)
    }
    
    // Emit applicants updated event
    if (this.eventBus) {
      this.eventBus.emit("staff:applicants:updated", { 
        applicants: newState.staff.applicants 
      })
    }
    
    return newState
  }
  
  /**
   * Hire an employee from the applicant pool
   * @param state Current game state
   * @param applicantIndex Index of the applicant to hire
   */
  hireEmployee(state: GameState, applicantIndex: number): GameState {
    // Create deep copy of state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Check index bounds
    if (applicantIndex < 0 || applicantIndex >= newState.staff.applicants.length) {
      if (this.eventBus) {
        this.eventBus.emit("error", { message: "Invalid applicant index" })
      }
      return state
    }
    
    // Get the applicant
    const applicant = newState.staff.applicants[applicantIndex]
    
    // Check if player can afford the salary
    if (newState.money < applicant.salary) {
      if (this.eventBus) {
        this.eventBus.emit("error", { message: "Not enough money to hire this employee" })
      }
      return state
    }
    
    // Remove the employee from applicants list
    newState.staff.applicants.splice(applicantIndex, 1)
    
    // Generate a unique ID for the employee
    const employeeId = `employee_${Date.now()}_${Math.floor(Math.random() * 1000)}`
    
    // Add employee to hired staff
    newState.staff.employees[employeeId] = {
      ...applicant,
      id: employeeId,
      hireDate: newState.day,
      locationId: newState.activeLocationId || null, // Assign to current location
      performance: 1.0, // Starting performance
      satisfaction: 1.0, // Starting job satisfaction
    }
    
    // Emit employee hired event
    if (this.eventBus) {
      this.eventBus.emit("staff:hired", { 
        employee: newState.staff.employees[employeeId]
      })
    }
    
    return newState
  }
  
  /**
   * Fire an employee
   * @param state Current game state
   * @param employeeId ID of the employee to fire
   */
  fireEmployee(state: GameState, employeeId: string): GameState {
    // Create deep copy of state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Check if employee exists
    if (!newState.staff.employees[employeeId]) {
      if (this.eventBus) {
        this.eventBus.emit("error", { message: "Employee not found" })
      }
      return state
    }
    
    // Get the employee for the event
    const employee = newState.staff.employees[employeeId]
    
    // Remove employee
    delete newState.staff.employees[employeeId]
    
    // Emit employee fired event
    if (this.eventBus) {
      this.eventBus.emit("staff:fired", { employee })
    }
    
    return newState
  }
  
  /**
   * Reassign an employee to a different location
   * @param state Current game state
   * @param employeeId ID of the employee to reassign
   * @param locationId ID of the location to assign to, or null for none
   */
  reassignEmployee(state: GameState, employeeId: string, locationId: string | null): GameState {
    // Create deep copy of state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Check if employee exists
    if (!newState.staff.employees[employeeId]) {
      if (this.eventBus) {
        this.eventBus.emit("error", { message: "Employee not found" })
      }
      return state
    }
    
    // Check if location exists (if not null)
    if (locationId !== null && !newState.locations?.[locationId]) {
      if (this.eventBus) {
        this.eventBus.emit("error", { message: "Location not found" })
      }
      return state
    }
    
    // Update employee location
    newState.staff.employees[employeeId].locationId = locationId
    
    // Emit employee reassigned event
    if (this.eventBus) {
      this.eventBus.emit("staff:reassigned", { 
        employee: newState.staff.employees[employeeId],
        locationId 
      })
    }
    
    return newState
  }
  
  /**
   * Train an employee to improve their skills
   * @param state Current game state
   * @param employeeId ID of the employee to train
   */
  trainEmployee(state: GameState, employeeId: string): GameState {
    // Create deep copy of state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Check if employee exists
    if (!newState.staff.employees[employeeId]) {
      if (this.eventBus) {
        this.eventBus.emit("error", { message: "Employee not found" })
      }
      return state
    }
    
    const employee = newState.staff.employees[employeeId]
    
    // Calculate training cost based on skill level
    const trainingCost = this.calculateTrainingCost(employee.skill)
    
    // Check if player can afford it
    if (newState.money < trainingCost) {
      if (this.eventBus) {
        this.eventBus.emit("error", { message: "Not enough money for training" })
      }
      return state
    }
    
    // Deduct money
    newState.money -= trainingCost
    
    // Improve skill
    const oldSkill = employee.skill
    employee.skill = Math.min(5, employee.skill + 0.5)
    
    // Increase salary expectations slightly
    employee.salary = Math.round(employee.salary * 1.05)
    
    // Increase satisfaction for being trained
    employee.satisfaction = Math.min(1.0, employee.satisfaction + 0.1)
    
    // Emit employee trained event
    if (this.eventBus) {
      this.eventBus.emit("staff:trained", { 
        employee,
        oldSkill,
        newSkill: employee.skill,
        cost: trainingCost
      })
    }
    
    return newState
  }
  
  /**
   * Give an employee a raise to improve satisfaction
   * @param state Current game state
   * @param employeeId ID of the employee to raise
   * @param percentage Percentage increase in salary
   */
  giveRaise(state: GameState, employeeId: string, percentage: number): GameState {
    // Create deep copy of state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Validate percentage (between 5% and 50%)
    const validPercentage = Math.min(50, Math.max(5, percentage))
    
    // Check if employee exists
    if (!newState.staff.employees[employeeId]) {
      if (this.eventBus) {
        this.eventBus.emit("error", { message: "Employee not found" })
      }
      return state
    }
    
    const employee = newState.staff.employees[employeeId]
    const oldSalary = employee.salary
    
    // Increase salary
    employee.salary = Math.round(employee.salary * (1 + validPercentage / 100))
    
    // Increase satisfaction
    const satisfactionBoost = validPercentage / 100
    employee.satisfaction = Math.min(1.0, employee.satisfaction + satisfactionBoost)
    
    // Emit salary raised event
    if (this.eventBus) {
      this.eventBus.emit("staff:salary:raised", { 
        employee,
        oldSalary,
        newSalary: employee.salary,
        percentage: validPercentage
      })
    }
    
    return newState
  }
  
  /**
   * Apply daily staff expenses and update employee stats
   * @param state Current game state
   */
  applyDailyStaffUpdates(state: GameState): GameState {
    // Create deep copy of state
    const newState = JSON.parse(JSON.stringify(state))
    
    if (!newState.staff || !newState.staff.employees) {
      return state
    }
    
    let totalDailySalaries = 0
    
    // Update each employee
    for (const employeeId in newState.staff.employees) {
      const employee = newState.staff.employees[employeeId]
      
      // Add daily salary to expenses
      const dailySalary = Math.round(employee.salary / 30) // Monthly salary / 30 days
      totalDailySalaries += dailySalary
      
      // Random chance for satisfaction changes
      if (Math.random() < 0.05) {
        // 5% chance of satisfaction change
        if (Math.random() < 0.5) {
          // 50% chance of decrease
          employee.satisfaction = Math.max(0, employee.satisfaction - 0.05)
        } else {
          // 50% chance of increase
          employee.satisfaction = Math.min(1.0, employee.satisfaction + 0.03)
        }
      }
      
      // Performance affected by satisfaction
      employee.performance = 0.5 + (employee.satisfaction * 0.5)
      
      // Check if employee might quit (if very unsatisfied)
      if (employee.satisfaction < 0.2 && Math.random() < 0.1) {
        // 10% chance of quitting if satisfaction is below 20%
        if (this.eventBus) {
          this.eventBus.emit("staff:quit", { employee })
        }
        delete newState.staff.employees[employeeId]
      }
    }
    
    // Update staff expenses
    newState.dailyStats.staffExpenses = totalDailySalaries
    
    // Add to total daily expenses
    newState.dailyStats.expenses += totalDailySalaries
    
    // Update profit
    newState.dailyStats.profit = newState.dailyStats.revenue - newState.dailyStats.expenses
    
    // Emit staff expenses updated event
    if (this.eventBus) {
      this.eventBus.emit("staff:expenses:updated", { 
        expenses: totalDailySalaries 
      })
    }
    
    return newState
  }
  
  /**
   * Calculate training cost based on current skill level
   */
  private calculateTrainingCost(skill: number): number {
    const baseCost = 50000 // Rp. 50,000 base cost
    const multiplier = Math.pow(1.5, skill) // Higher skill = higher training cost
    return Math.round(baseCost * multiplier)
  }
  
  /**
   * Generate a random employee
   */
  private generateEmployee(role?: StaffRole): Employee {
    // Generate a random Indonesian name
    const name = this.nameGenerator.generateName()
    
    // Determine role if not specified
    const actualRole = role || this.randomRole()
    
    // Base stats by role
    const baseStats = this.getBaseStatsByRole(actualRole)
    
    // Random variation
    const skillVariation = (Math.random() * 1.5) - 0.5 // -0.5 to +1.0
    
    return {
      name,
      role: actualRole,
      skill: Math.max(1, Math.min(5, baseStats.skill + skillVariation)),
      salary: Math.round(baseStats.salary * (0.8 + (Math.random() * 0.4))), // 80-120% of base
    }
  }
  
  /**
   * Get base stats by role
   */
  private getBaseStatsByRole(role: StaffRole): { skill: number, salary: number } {
    switch (role) {
      case "cashier":
        return {
          skill: 1.5,
          salary: 2000000 // Rp. 2,000,000 per month
        }
      case "cook":
        return {
          skill: 2.0,
          salary: 3000000 // Rp. 3,000,000 per month
        }
      case "manager":
        return {
          skill: 3.0,
          salary: 5000000 // Rp. 5,000,000 per month
        }
      default:
        return {
          skill: 1.0,
          salary: 1500000 // Rp. 1,500,000 per month
        }
    }
  }
  
  /**
   * Get a random role
   */
  private randomRole(): StaffRole {
    const roles: StaffRole[] = ["cashier", "cook", "manager"]
    const weights = [0.5, 0.3, 0.2] // 50% cashier, 30% cook, 20% manager
    
    // Weighted random selection
    const rand = Math.random()
    let cumulativeWeight = 0
    
    for (let i = 0; i < roles.length; i++) {
      cumulativeWeight += weights[i]
      if (rand <= cumulativeWeight) {
        return roles[i]
      }
    }
    
    // Default
    return "cashier"
  }
  
  /**
   * Calculate the staff efficiency bonus for a location
   * @param state Current game state
   * @param locationId ID of the location to check
   * @returns Efficiency bonus between 0 and 1
   */
  calculateStaffEfficiencyBonus(state: GameState, locationId: string): number {
    // Default if no staff
    if (!state.staff || !state.staff.employees) {
      return 0
    }
    
    // Find employees at this location
    const locationEmployees = Object.values(state.staff.employees)
      .filter(employee => employee.locationId === locationId)
    
    if (locationEmployees.length === 0) {
      return 0
    }
    
    // Calculate weighted skill based on role importance
    let totalWeightedScore = 0
    let roleCount = {
      "cashier": 0,
      "cook": 0,
      "manager": 0
    }
    
    // Count employees by role and sum up their performance-weighted skills
    for (const employee of locationEmployees) {
      roleCount[employee.role]++
      
      // Weight by role importance and performance
      let roleWeight = 0
      switch (employee.role) {
        case "cashier": roleWeight = 0.6; break
        case "cook": roleWeight = 1.0; break
        case "manager": roleWeight = 1.2; break
      }
      
      totalWeightedScore += employee.skill * employee.performance * roleWeight
    }
    
    // Calculate bonus based on staff composition and skills
    let staffBonus = totalWeightedScore / (locationEmployees.length * 5) // Normalize to 0-1 range
    
    // Bonus for having balanced staff (at least one of each role)
    if (roleCount.cashier > 0 && roleCount.cook > 0 && roleCount.manager > 0) {
      staffBonus *= 1.25 // 25% bonus for having all roles covered
    }
    
    return Math.min(1, staffBonus)
  }
}