import { Component } from 'react';
export default class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e) { console.warn('3D scene disabled:', e.message); }
  render() { return this.state.failed ? <div className="scene scene-fallback" /> : this.props.children; }
}
