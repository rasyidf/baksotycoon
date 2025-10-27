import { ITimer } from "../ITimer"
import { BrowserTimer } from "../timers/BrowserTimer"
import { IGameRenderer } from "../renderers/IGameRenderer"
import { CanvasRenderer } from "../renderers/CanvasRenderer"
import { EventEmitter } from "../events/EventEmitter"
import type { GameEvents } from "../events/GameEvents"
import CustomerManager from "../managers/CustomerManager"
import ResourceManager from "../managers/ResourceManager"
import EventManager from "../managers/EventManager"
import StateManager from "../managers/StateManager"
import WeatherManager from "../managers/WeatherManager"
import GameManager from "../managers/GameManager"
import StoreManager from "../managers/StoreManager" 
import { FranchiseManager } from "../managers/FranchiseManager"
import type { GameState } from "../types" // Import GameState type

/**
 * Game Dependency Injection Container
 * Manages all dependencies for the game engine
 */
export class GameContainer {
  private _timer: ITimer
  private _renderer: IGameRenderer | null = null
  private _events: EventEmitter<GameEvents>
  private _stateManager: StateManager | null = null
  private _customerManager: CustomerManager
  private _resourceManager: ResourceManager
  private _eventManager: EventManager
  private _weatherManager: WeatherManager
  private _storeManager: StoreManager
  private _franchiseManager: FranchiseManager | null = null // Add FranchiseManager reference
  private _gameManager: GameManager | null = null
  private _initialState: GameState
  private _initialized: boolean = false

  constructor(initialState: GameState) {
    // Store initial state
    this._initialState = JSON.parse(JSON.stringify(initialState))
    
    // Create the event bus first since other components depend on it
    this._events = new EventEmitter<GameEvents>()
    
    // Create managers
    this._customerManager = new CustomerManager()
    this._resourceManager = new ResourceManager()
    this._eventManager = new EventManager()
    this._weatherManager = new WeatherManager()
    this._storeManager = new StoreManager()
    
    // Create timer
    this._timer = new BrowserTimer()

    console.log("GameContainer created with initial state")
  }

  /**
   * Initialize the container with custom dependencies if provided
   * @param options Optional custom dependency implementations
   */
  public initialize(options?: {
    timer?: ITimer
    renderer?: IGameRenderer
    initialState?: GameState
  }): void {
    if (this._initialized) {
      console.warn("GameContainer already initialized, skipping")
      return
    }

    console.log("Initializing GameContainer...")
    
    try {
      // Use provided timer or keep the default one
      if (options?.timer) {
        this._timer = options.timer
      }
      
      // Create state manager with initial state (use provided or fallback to constructor state)
      const stateToUse = options?.initialState || this._initialState
      this._stateManager = new StateManager(stateToUse, this.events)
      console.log("StateManager initialized")
      
      // Create or use provided renderer
      this._renderer = options?.renderer || new CanvasRenderer(this.timer)
      console.log("Renderer initialized")
      
      // Connect managers to event bus
      this._eventManager.setEventBus(this.events)
      this._weatherManager.setEventBus(this.events)
      this._resourceManager.setEventBus(this.events)
      this._storeManager.setEventBus(this.events)
      console.log("Managers connected to event bus")
      
      // Initialize store-related state
      if (this._stateManager) {
        const storeInitialized = this._storeManager.initializeStoreState(stateToUse)
        this._stateManager.updateState(storeInitialized)
        console.log("Store state initialized")
        
        // Initialize FranchiseManager after StoreManager is setup
        this._franchiseManager = new FranchiseManager(
          this._stateManager.getState(), 
          this._storeManager,
          this.events
        )
        console.log("FranchiseManager initialized")
      }
      
      // Initialize renderer
      if (this._renderer) {
        this._renderer.init()
        console.log("Renderer initialized")
      }
      
      // Connect customer manager events to main event bus
      this._customerManager.events.on("customer:patience:change", ({ customerId, currentPatience, maxPatience }) => {
        this.events.emit("customer:patience:change", { 
          customerId, 
          currentPatience, 
          maxPatience,
          patiencePercentage: Math.max(0, Math.min(1, currentPatience / maxPatience))
        })
      })
      
      this._customerManager.events.on("customer:abandon", (customer) => {
        this.events.emit("customer:abandon", { customer })
      })
      
      // Create the game manager now that all other components are initialized
      this._gameManager = new GameManager(
        this.events,
        this._customerManager,
        this.stateManager,
        this._weatherManager,
        this._timer,
        this.renderer,
        this._resourceManager
      )
      console.log("GameManager initialized")

      this._initialized = true
      console.log("GameContainer initialization complete")
    } catch (err) {
      console.error("Error during GameContainer initialization:", err)
      throw new Error(`GameContainer initialization failed: ${err instanceof Error ? err.message : String(err)}`)
    }
  }

  /**
   * Release all resources and clean up
   */
  public dispose(): void {
    if (this._renderer) {
      try {
        this._renderer.destroy()
      } catch (err) {
        console.error("Error destroying renderer:", err)
      }
    }
    this._events.clearAll()
    this._initialized = false
  }

  /**
   * Get the timer implementation
   */
  public get timer(): ITimer {
    return this._timer
  }

  /**
   * Get the renderer implementation
   */
  public get renderer(): IGameRenderer {
    if (!this._renderer) {
      console.error("Renderer accessed before initialization")
      throw new Error("Renderer not initialized. Call initialize() first.")
    }
    return this._renderer
  }

  /**
   * Get the event emitter
   */
  public get events(): EventEmitter<GameEvents> {
    return this._events
  }

  /**
   * Get the state manager
   */
  public get stateManager(): StateManager {
    if (!this._stateManager) {
      console.error("StateManager accessed before initialization")
      throw new Error("State manager not initialized. Call initialize() first.")
    }
    return this._stateManager
  }

  /**
   * Get the customer manager
   */
  public get customerManager(): CustomerManager {
    return this._customerManager
  }

  /**
   * Get the resource manager
   */
  public get resourceManager(): ResourceManager {
    return this._resourceManager
  }

  /**
   * Get the event manager
   */
  public get eventManager(): EventManager {
    return this._eventManager
  }

  /**
   * Get the weather manager
   */
  public get weatherManager(): WeatherManager {
    return this._weatherManager
  }

  /**
   * Get the store manager
   */
  public get storeManager(): StoreManager {
    return this._storeManager
  }

  /**
   * Get the franchise manager
   */
  public get franchiseManager(): FranchiseManager {
    if (!this._franchiseManager) {
      console.error("FranchiseManager accessed before initialization")
      throw new Error("Franchise manager not initialized. Call initialize() first.")
    }
    return this._franchiseManager
  }
  
  /**
   * Get the game manager
   */
  public get gameManager(): GameManager {
    if (!this._gameManager) {
      console.error("GameManager accessed before initialization")
      throw new Error("Game manager not initialized. Call initialize() first.")
    }
    return this._gameManager
  }
}