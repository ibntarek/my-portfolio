import { Component } from 'react'

// Keeps an optional piece of UI (a 3D scene, a lazy chunk) from taking the whole page down if it fails to load.
export default class SafeBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error) { this.props.onError?.(error) }
  render() { return this.state.failed ? (this.props.fallback ?? null) : this.props.children }
}
