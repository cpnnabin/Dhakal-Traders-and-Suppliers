import { useState, useEffect, useRef } from 'react';

/**
 * Base class for all ViewModels in the MVVM architecture.
 *
 * Provides:
 * - [isLoading] flag for UI spinners
 * - [error] string for error messages
 * - [setBusy] / [setError] helpers
 * - Observer pattern so React components can subscribe to state changes.
 */
class BaseViewModel {
  constructor() {
    this._isLoading = false;
    this._error = null;
    this._listeners = [];
  }

  /**
   * Whether a request is currently in flight.
   * @returns {boolean}
   */
  get isLoading() {
    return this._isLoading;
  }

  /**
   * The current error message, if any.
   * @returns {string?}
   */
  get error() {
    return this._error;
  }

  /**
   * Registers a listener to be called whenever state changes.
   * @param {Function} listener - Callback invoked on state change.
   * @returns {Function} Unsubscribe function.
   */
  subscribe(listener) {
    this._listeners.push(listener);
    return () => {
      this._listeners = this._listeners.filter((l) => l !== listener);
    };
  }

  /**
   * Notifies all subscribed listeners that state has changed.
   */
  notify() {
    this._listeners.forEach((listener) => listener());
  }

  /**
   * Sets loading state and notifies listeners.
   * @param {boolean} value - The new loading state.
   */
  setBusy(value) {
    this._isLoading = value;
    this._error = null;
    this.notify();
  }

  /**
   * Sets an error message and stops loading.
   * @param {string} message - The error message.
   */
  setError(message) {
    this._error = message;
    this._isLoading = false;
    this.notify();
  }

  /**
   * Clears any existing error.
   */
  clearError() {
    this._error = null;
    this.notify();
  }
}

/**
 * React hook to subscribe a component to a ViewModel's state changes.
 * @param {BaseViewModel} viewModel - The ViewModel instance.
 * @returns {BaseViewModel} The same ViewModel instance.
 */
export function useViewModel(viewModel) {
  const [, forceUpdate] = useState(0);
  const vmRef = useRef(viewModel);

  useEffect(() => {
    return vmRef.current.subscribe(() => forceUpdate((n) => n + 1));
  }, []);

  return vmRef.current;
}

export default BaseViewModel;
