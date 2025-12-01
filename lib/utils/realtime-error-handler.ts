/**
 * Real-time connection error handling
 * Handles WebSocket disconnections and reconnections
 */

import { RealtimeChannel } from '@supabase/supabase-js'
import { AppError, ErrorType, logError } from './error-handling'

/**
 * Connection state
 */
export enum ConnectionState {
  CONNECTED = 'connected',
  CONNECTING = 'connecting',
  DISCONNECTED = 'disconnected',
  ERROR = 'error',
}

/**
 * Reconnection options
 */
export interface ReconnectionOptions {
  maxRetries?: number
  initialDelay?: number
  maxDelay?: number
  backoffMultiplier?: number
}

/**
 * Default reconnection options
 */
const DEFAULT_RECONNECTION_OPTIONS: Required<ReconnectionOptions> = {
  maxRetries: 5,
  initialDelay: 1000,
  maxDelay: 30000,
  backoffMultiplier: 2,
}

/**
 * Real-time connection manager
 */
export class RealtimeConnectionManager {
  private state: ConnectionState = ConnectionState.DISCONNECTED
  private retryCount = 0
  private retryTimeout?: NodeJS.Timeout
  private listeners: Set<(state: ConnectionState) => void> = new Set()
  
  constructor(
    private channel: RealtimeChannel,
    private options: ReconnectionOptions = {}
  ) {
    this.options = { ...DEFAULT_RECONNECTION_OPTIONS, ...options }
    this.setupChannelListeners()
  }
  
  /**
   * Setup channel event listeners
   */
  private setupChannelListeners() {
    this.channel
      .on('system', { event: 'error' }, (payload) => {
        this.handleError(payload)
      })
      .on('system', { event: 'close' }, () => {
        this.handleDisconnect()
      })
  }
  
  /**
   * Handle connection error
   */
  private handleError(payload: any) {
    logError(
      new AppError(
        'Real-time connection error',
        ErrorType.REALTIME,
        0,
        payload
      ),
      { component: 'RealtimeConnectionManager', action: 'handleError' }
    )
    
    this.setState(ConnectionState.ERROR)
    this.attemptReconnect()
  }
  
  /**
   * Handle disconnection
   */
  private handleDisconnect() {
    logError(
      new AppError(
        'Real-time connection closed',
        ErrorType.REALTIME,
        0
      ),
      { component: 'RealtimeConnectionManager', action: 'handleDisconnect' }
    )
    
    this.setState(ConnectionState.DISCONNECTED)
    this.attemptReconnect()
  }
  
  /**
   * Attempt to reconnect
   */
  private attemptReconnect() {
    if (this.retryCount >= this.options.maxRetries!) {
      logError(
        new AppError(
          'Max reconnection attempts reached',
          ErrorType.REALTIME,
          0
        ),
        { 
          component: 'RealtimeConnectionManager', 
          action: 'attemptReconnect',
          metadata: { retryCount: this.retryCount }
        }
      )
      return
    }
    
    const delay = Math.min(
      this.options.initialDelay! * Math.pow(this.options.backoffMultiplier!, this.retryCount),
      this.options.maxDelay!
    )
    
    this.setState(ConnectionState.CONNECTING)
    this.retryCount++
    
    this.retryTimeout = setTimeout(() => {
      this.reconnect()
    }, delay)
  }
  
  /**
   * Reconnect to channel
   */
  private async reconnect() {
    try {
      await this.channel.subscribe()
      this.setState(ConnectionState.CONNECTED)
      this.retryCount = 0
    } catch (error) {
      logError(error, {
        component: 'RealtimeConnectionManager',
        action: 'reconnect',
      })
      this.attemptReconnect()
    }
  }
  
  /**
   * Set connection state
   */
  private setState(state: ConnectionState) {
    this.state = state
    this.notifyListeners(state)
  }
  
  /**
   * Notify state listeners
   */
  private notifyListeners(state: ConnectionState) {
    this.listeners.forEach(listener => listener(state))
  }
  
  /**
   * Add state change listener
   */
  public onStateChange(listener: (state: ConnectionState) => void) {
    this.listeners.add(listener)
    
    // Return unsubscribe function
    return () => {
      this.listeners.delete(listener)
    }
  }
  
  /**
   * Get current state
   */
  public getState(): ConnectionState {
    return this.state
  }
  
  /**
   * Manually trigger reconnection
   */
  public async forceReconnect() {
    this.retryCount = 0
    if (this.retryTimeout) {
      clearTimeout(this.retryTimeout)
    }
    await this.reconnect()
  }
  
  /**
   * Cleanup
   */
  public cleanup() {
    if (this.retryTimeout) {
      clearTimeout(this.retryTimeout)
    }
    this.listeners.clear()
  }
}

/**
 * Create connection manager for channel
 */
export function createConnectionManager(
  channel: RealtimeChannel,
  options?: ReconnectionOptions
): RealtimeConnectionManager {
  return new RealtimeConnectionManager(channel, options)
}

/**
 * Handle real-time subscription errors
 */
export function handleSubscriptionError(
  error: unknown,
  channelName: string
): void {
  logError(
    error instanceof Error ? error : new AppError(
      'Real-time subscription error',
      ErrorType.REALTIME,
      0,
      { error }
    ),
    {
      component: 'RealtimeSubscription',
      action: 'subscribe',
      metadata: { channelName }
    }
  )
}
